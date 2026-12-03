using Microsoft.Win32;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Text;
using System.Web.Script.Serialization;

internal static class BrowserHost
{
    private const string Name = "app.fabricdownloadmanager.desktop";
    private static readonly string HostPath = typeof(BrowserHost).Assembly.Location;
    private static readonly string HostFolder = Path.GetDirectoryName(HostPath);
    private static readonly string[] ChromiumKeys = {
        @"Software\Google\Chrome\NativeMessagingHosts\",
        @"Software\Microsoft\Edge\NativeMessagingHosts\",
        @"Software\Chromium\NativeMessagingHosts\",
        @"Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\"
    };
    private const string FirefoxKey = @"Software\Mozilla\NativeMessagingHosts\";

    private static int Main(string[] args)
    {
        try
        {
            if (args.Length == 1 && args[0] == "--register")
                Configure(true, Registry.CurrentUser);
            else if (args.Length == 1 && args[0] == "--unregister")
                Configure(false, Registry.CurrentUser);
            else if (args.Length == 1 && args[0] == "--register-machine")
                Configure(true, Registry.LocalMachine);
            else if (args.Length == 1 && args[0] == "--unregister-machine")
                Configure(false, Registry.LocalMachine);
            else
                ReadMessage();
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }

    private static void Configure(bool install, RegistryKey root)
    {
        var chromium = Path.Combine(HostFolder, "chromium-host.json");
        var firefox = Path.Combine(HostFolder, "firefox-host.json");
        if (install)
        {
            var json = new JavaScriptSerializer();
            File.WriteAllText(chromium, json.Serialize(new {
                name = Name, description = "Starts Fabric Download Manager", path = HostPath, type = "stdio",
                allowed_origins = new[] {
                    // The bundled extension and the published Edge add-on.
                    "chrome-extension://nlicjioginmchfdapmlhofgghnpldedk/",
                    "chrome-extension://lkiejhnfiocmimfckameljodcggjdhan/"
                }
            }));
            File.WriteAllText(firefox, json.Serialize(new {
                name = Name, description = "Starts Fabric Download Manager", path = HostPath, type = "stdio",
                allowed_extensions = new[] { "browser@fabricdownloadmanager.local" }
            }));
        }

        foreach (var key in ChromiumKeys)
            ConfigureKey(root, key + Name, chromium, install);
        ConfigureKey(root, FirefoxKey + Name, firefox, install);
        if (!install)
        {
            File.Delete(chromium);
            File.Delete(firefox);
        }
    }

    private static void ConfigureKey(RegistryKey root, string name, string manifest, bool install)
    {
        if (install)
        {
            using (var key = root.CreateSubKey(name))
                key.SetValue("", manifest);
            return;
        }
        using (var key = root.OpenSubKey(name))
            if (key == null || !String.Equals(key.GetValue("") as string, manifest, StringComparison.OrdinalIgnoreCase))
                return;
        root.DeleteSubKey(name, false);
    }

    private static void ReadMessage()
    {
        // The browser authorizes the extension using the installed host manifest.
        using (var input = new BinaryReader(Console.OpenStandardInput()))
        using (var output = new BinaryWriter(Console.OpenStandardOutput()))
        {
            var size = input.ReadInt32();
            if (size <= 0 || size > 128 * 1024) return;
            var bytes = input.ReadBytes(size);
            if (bytes.Length != size) return;
            var json = new JavaScriptSerializer();
            var message = json.Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(bytes));
            object wake;
            var reply = message.TryGetValue("wake", out wake) && Equals(wake, true)
                ? (object)new { started = Wake() }
                : Relay(message, json);
            var result = Encoding.UTF8.GetBytes(json.Serialize(reply));
            output.Write(result.Length);
            output.Write(result);
            output.Flush();
        }
    }

    private static bool Wake()
    {
        var executable = Path.GetFullPath(Path.Combine(HostFolder, "..", "..", "fdm.exe"));
        using (var process = Process.Start(new ProcessStartInfo(executable, "--browser-wake") {
            UseShellExecute = true,
            WorkingDirectory = Path.GetDirectoryName(executable)
        }))
            return process != null;
    }

    private static object Relay(Dictionary<string, object> message, JavaScriptSerializer json)
    {
        object command, port, payload;
        message.TryGetValue("command", out command);
        message.TryGetValue("port", out port);
        message.TryGetValue("payload", out payload);
        if (Equals(command, "probe"))
        {
            var pings = new List<object>();
            for (var candidate = 19288; candidate <= 19290; candidate++)
            {
                var ping = Request(candidate, "ping", null, json);
                if (ping != null) pings.Add(new { port = candidate, ping = ping });
            }
            return new { pings = pings };
        }
        var endpoint = command as string;
        if (!(port is int) || (int)port < 19288 || (int)port > 19290 ||
            (endpoint != "add" && endpoint != "confirm") || !(payload is Dictionary<string, object>))
            return null;
        var identity = Request((int)port, "ping", null, json) as Dictionary<string, object>;
        object app, version;
        if (identity == null || !identity.TryGetValue("app", out app) || !Equals(app, "fdm") ||
            !identity.TryGetValue("api", out version) || !Equals(version, 1)) return null;
        return Request((int)port, endpoint, payload, json);
    }

    private static object Request(int port, string endpoint, object payload, JavaScriptSerializer json)
    {
        var request = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + port + "/" + endpoint);
        request.Proxy = null;
        request.AllowAutoRedirect = false;
        request.Timeout = endpoint == "ping" ? 500 : endpoint == "confirm" ? 3000 : 10000;
        request.ReadWriteTimeout = request.Timeout;
        try
        {
            if (payload != null)
            {
                var body = Encoding.UTF8.GetBytes(json.Serialize(payload));
                if (body.Length > 64 * 1024) return new { status = 413 };
                request.Method = "POST";
                request.ContentType = "application/json";
                request.ContentLength = body.Length;
                using (var output = request.GetRequestStream()) output.Write(body, 0, body.Length);
            }
            using (var response = (HttpWebResponse)request.GetResponse())
            using (var reader = new StreamReader(response.GetResponseStream()))
            {
                if (response.StatusCode != HttpStatusCode.OK) return new { status = (int)response.StatusCode };
                var buffer = new char[4096];
                var count = reader.ReadBlock(buffer, 0, buffer.Length);
                if (count == buffer.Length) return null;
                var body = json.DeserializeObject(new string(buffer, 0, count));
                return endpoint == "ping" ? body : new { status = 200, body = body };
            }
        }
        catch (WebException error)
        {
            using (var response = error.Response as HttpWebResponse)
                return response == null || endpoint == "ping" ? null : new { status = (int)response.StatusCode };
        }
        catch (ArgumentException)
        {
            return null;
        }
    }
}
