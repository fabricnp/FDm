import { readFile, writeFile } from 'node:fs/promises'

export default async function msiBrowserHost(path) {
  const project = await readFile(path, 'utf8')
  const helper = '<File Name="fdm-browser-host.exe"'
  const components = '<ComponentGroup Id="ProductComponents" Directory="APPLICATIONFOLDER">'
  if (!project.includes(helper) || !project.includes(components)) {
    throw new Error('Cannot locate FDm browser host in the MSI project')
  }
  await writeFile(
    path,
    project
      .replace(helper, '<File Id="FdmBrowserHost" Name="fdm-browser-host.exe"')
      .replace(
        components,
        `${components}
      <Component Id="FdmBrowserProtocol">
        <RegistryValue Root="HKLM" Key="Software\\Classes\\fabricdownloadmanager" Type="string" Value="URL:Fabric Download Manager" KeyPath="yes"/>
        <RegistryValue Root="HKLM" Key="Software\\Classes\\fabricdownloadmanager" Name="URL Protocol" Type="string" Value=""/>
        <RegistryValue Root="HKLM" Key="Software\\Classes\\fabricdownloadmanager\\shell\\open\\command" Type="string" Value="&quot;[#mainExecutable]&quot; &quot;%1&quot;"/>
      </Component>`
      )
      .replace(
        '</Product>',
        `  <CustomAction Id="FdmRegisterHost" FileKey="FdmBrowserHost" ExeCommand="--register-machine" Execute="deferred" Impersonate="no" Return="check"/>
    <CustomAction Id="FdmUnregisterHost" FileKey="FdmBrowserHost" ExeCommand="--unregister-machine" Execute="deferred" Impersonate="no" Return="ignore"/>
    <InstallExecuteSequence>
      <Custom Action="FdmRegisterHost" After="InstallFiles">NOT (REMOVE="ALL")</Custom>
      <Custom Action="FdmUnregisterHost" Before="RemoveFiles">REMOVE="ALL"</Custom>
    </InstallExecuteSequence>
  </Product>`
      )
  )
}
