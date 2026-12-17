using System;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Threading.Tasks;
using System.Runtime.InteropServices;

[assembly:System.Reflection.AssemblyVersion("1.7.0.0")]
[assembly:System.Reflection.AssemblyProduct("Ván Cờ")]
class VanCo : Form {
 const string Origin="https://vanco.local/";
 readonly WebView2 view=new WebView2();
 readonly HttpClient http=new HttpClient {Timeout=TimeSpan.FromSeconds(25)};
 readonly bool test;
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [STAThread] static void Main(string[] args){
  SetProcessDPIAware();
  Application.EnableVisualStyles();
  Application.Run(new VanCo(Array.IndexOf(args,"--self-test")>=0));
 }
 VanCo(bool testing){
  test=testing;
  Text="Ván Cờ";
  Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  BackColor=Color.FromArgb(19,21,19);
  MinimumSize=new Size(420,600);
  Size=new Size(1260,860);
  StartPosition=FormStartPosition.CenterScreen;
  if(test){ShowInTaskbar=false;Opacity=0;}
  else WindowState=FormWindowState.Maximized;
  view.DefaultBackgroundColor=BackColor;
  view.Dock=DockStyle.Fill;Controls.Add(view);
  Shown+=Init;
  FormClosed+=(s,e)=>http.Dispose();
 }
 async void Init(object sender,EventArgs e){
  try{
   ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
   http.DefaultRequestHeaders.UserAgent.ParseAdd("VanCo/1.7 (local game analysis)");
   string storage=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VanCo",test?"TestView":"Desktop");
   var env=await CoreWebView2Environment.CreateAsync(null,storage);
   await view.EnsureCoreWebView2Async(env);
   var core=view.CoreWebView2;
   core.Settings.AreDefaultContextMenusEnabled=false;
   core.Settings.IsStatusBarEnabled=false;
   core.Settings.IsZoomControlEnabled=true;
   core.SetVirtualHostNameToFolderMapping("vanco.local",Path.Combine(Application.StartupPath,"public"),CoreWebView2HostResourceAccessKind.Deny);
   core.NavigationStarting+=(s,a)=>a.Cancel=!a.Uri.StartsWith(Origin,StringComparison.OrdinalIgnoreCase);
   core.NewWindowRequested+=(s,a)=>a.Handled=true;
   core.AddWebResourceRequestedFilter("https://api.vanco.local/pub/*",CoreWebView2WebResourceContext.All);
   core.WebResourceRequested+=Proxy;
   core.Navigate(Origin+"index.html");
   if(test){
    await Wait("document.querySelector('.home .resume')");
    await core.ExecuteScriptAsync("document.querySelector('.resume').click()");
    await Wait("document.querySelector('.stat')");
    await core.ExecuteScriptAsync("document.querySelector('[data-a=lab]').click()");
    await Wait("document.querySelector('.pvs button')");
    await core.ExecuteScriptAsync("window.vanBack();window.vanBack();document.querySelector('.lookup input').value='BobbyD_Fischer';document.querySelector('.lookup button').click()");
    await Wait("document.querySelector('.gameRow')");
    Close();
   }
  }catch(Exception ex){
   Environment.ExitCode=1;
   if(test)File.WriteAllText(Path.Combine(Application.StartupPath,"desktop-error.txt"),ex.ToString());
   else MessageBox.Show("Không mở được Ván Cờ. "+ex.Message);
   Close();
  }
 }
 async Task Wait(string selector){
  for(int i=0;i<150;i++){
   await Task.Delay(200);
   if(await view.CoreWebView2.ExecuteScriptAsync("!!("+selector+")")=="true")return;
  }
  throw new Exception(selector+await view.CoreWebView2.ExecuteScriptAsync("document.body.innerText.slice(0,300)"));
 }
 async void Proxy(object sender,CoreWebView2WebResourceRequestedEventArgs args){
  var wait=args.GetDeferral();
  try{
   string path=new Uri(args.Request.Uri).AbsolutePath;
   int status=404;
   byte[] data={123,125};
   if(Regex.IsMatch(path,@"^/pub/player/[a-z0-9_-]{1,50}(/stats|/games/(archives|[0-9]{4}/[0-9]{2}))?$")){
    try{
     using(var response=await http.GetAsync("https://api.chess.com"+path)){
      status=(int)response.StatusCode;
      if(status==200)data=await response.Content.ReadAsByteArrayAsync();
     }
    }catch{status=502;}
   }
   if(!IsDisposed)args.Response=view.CoreWebView2.Environment.CreateWebResourceResponse(new MemoryStream(data),status,status==200?"OK":"Error","Access-Control-Allow-Origin: https://vanco.local\r\nContent-Type: application/json\r\nCache-Control: no-store");
  }finally{wait.Complete();}
 }
}
