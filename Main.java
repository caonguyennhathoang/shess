package vn.vanco.review;
import android.app.Activity;
import android.webkit.*;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.content.Intent;
import android.widget.Toast;
import java.io.*;
import java.net.*;
public class Main extends Activity{
 WebView web;
 String pending;
 static final String origin="https://appassets.androidplatform.net/";
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  web.setBackgroundColor(0xff050605);
  // Size the WebView itself so fullscreen HTML dialogs respect the same safe area.
  FrameLayout frame=new FrameLayout(this);
  frame.setBackgroundColor(0xff131512);
  frame.addView(web,FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT);
  if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
  frame.setOnApplyWindowInsetsListener((v,insets)->{
   if(Build.VERSION.SDK_INT>=30){
    android.graphics.Insets safe=insets.getInsets(WindowInsets.Type.systemBars()
      |WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
    return WindowInsets.CONSUMED;
   }
   android.graphics.Insets safe=insets.getSystemWindowInsets();
   v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
   return insets.consumeSystemWindowInsets();
  });
  setContentView(frame);
  frame.requestApplyInsets();
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.addJavascriptInterface(this,"VanCo");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
    String url=req.getUrl().toString();
    if(!url.startsWith(origin))return null;
    String p=req.getUrl().getPath().substring(1);
    try{
     if(p.matches("pub/player/[a-z0-9_-]{1,50}(/stats|/games/(archives|[0-9]{4}/[0-9]{2}))?")){
      HttpURLConnection h=(HttpURLConnection)new URL("https://api.chess.com/"+p).openConnection();
      h.setRequestProperty("User-Agent","Shess/1.12.1 (local game analysis)");
      h.setConnectTimeout(12000);h.setReadTimeout(25000);
      if(!p.contains("/games/")&&!p.endsWith("/stats")){
       org.json.JSONObject profile=new org.json.JSONObject(read(h));
       long id=profile.optLong("player_id",-1);
       if(id>0&&profile.optString("avatar","").isEmpty())try{
        HttpURLConnection page=(HttpURLConnection)new URL("https://www.chess.com/member/"+p.substring(11)).openConnection();
        page.setRequestProperty("User-Agent","Shess/1.12.1 (local game analysis)");
        page.setConnectTimeout(6500);page.setReadTimeout(6500);
        java.util.regex.Matcher m=java.util.regex.Pattern.compile("https://images[.]chesscomfiles[.]com/uploads/v1/user/"+id+"[.][\\w.@-]+[.](?:png|jpg|jpeg|webp)").matcher(read(page));
        if(m.find())profile.put("avatar",m.group());
       }catch(Exception ignored){}
       return new WebResourceResponse("application/json","utf-8",new ByteArrayInputStream(profile.toString().getBytes("UTF-8")));
      }
      return new WebResourceResponse("application/json","utf-8",h.getInputStream());
     }
     if(p.equals("data/masters-book.bin.gz"))p="data/masters-book.pack";
     if(p.isEmpty())p="index.html";
     if(p.contains(".."))throw new IOException();
     String type=p.endsWith(".html")?"text/html":p.endsWith(".js")?"text/javascript":p.endsWith(".css")?"text/css":p.endsWith(".png")?"image/png":p.endsWith(".ico")?"image/x-icon":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".woff2")?"font/woff2":p.endsWith(".wasm")?"application/wasm":p.endsWith(".json")?"application/json":"application/octet-stream";
     return new WebResourceResponse(type,type.startsWith("text/")?"utf-8":null,getAssets().open(p));
    }catch(Exception e){return new WebResourceResponse("application/json","utf-8",new ByteArrayInputStream("{\"error\":\"Kiểm tra tên người chơi và kết nối mạng rồi thử lại.\"}".getBytes()));}
   }
  });web.loadUrl(origin);
 }
 @Override public void onBackPressed(){
  web.evaluateJavascript("!!(window.vanBack && window.vanBack())",value->{if(!"true".equals(value))finish();});
 }
 private static String read(HttpURLConnection conn)throws IOException{
  try(Reader in=new InputStreamReader(conn.getInputStream(),"UTF-8")){
   StringBuilder s=new StringBuilder();char[] buf=new char[8192];int n;
   while((n=in.read(buf))!=-1&&s.length()<3000000)s.append(buf,0,n);
   return s.toString();
  }finally{conn.disconnect();}
 }
 @JavascriptInterface public void save(String data){
  runOnUiThread(()->{pending=data; startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,"Shess.json"),2);});
 }
 @JavascriptInterface public void copy(String text){
  runOnUiThread(()->getSystemService(android.content.ClipboardManager.class).setPrimaryClip(android.content.ClipData.newPlainText("Shess",text)));
 }
 byte[] picture;
 @JavascriptInterface public void picture(String base64,boolean share){
  if(base64.length()>8000000)return;
  final byte[] data=android.util.Base64.decode(base64,android.util.Base64.DEFAULT);
  if(!share){
   runOnUiThread(()->{picture=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("image/png").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,"Shess.png"),3);});
   return;
  }
  String file=java.util.UUID.randomUUID().toString()+".png";
  try{
   File dir=new File(getCacheDir(),"reviews");dir.mkdirs();
   File[] old=dir.listFiles();
   if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
   try(FileOutputStream out=new FileOutputStream(new File(dir,file))){out.write(data);}
   android.net.Uri uri=android.net.Uri.parse("content://vn.vanco.review.images/"+file);
   Intent send=new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   send.setClipData(android.content.ClipData.newRawUri("Shess",uri));
   runOnUiThread(()->startActivity(Intent.createChooser(send,"Chia sẻ đánh giá ván đấu")));
  }catch(IOException e){runOnUiThread(()->Toast.makeText(this,"Không thể tạo ảnh",Toast.LENGTH_SHORT).show());}
 }
 File movie, pendingMovie;
 FileOutputStream movieStream;
 @JavascriptInterface public synchronized void cancelMovie(){
  if(movieStream!=null)try{movieStream.close();}catch(IOException ignored){}
  if(movie!=null)movie.delete();
  movie=null;movieStream=null;
 }
 @JavascriptInterface public synchronized boolean beginMovie(String ext){
  cancelMovie();
  if(!"webm".equals(ext)&&!"mp4".equals(ext))return false;
  File dir=new File(getCacheDir(),"reviews");dir.mkdirs();
  File[] old=dir.listFiles();
  if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
  movie=new File(dir,java.util.UUID.randomUUID().toString()+"."+ext);
  try{movieStream=new FileOutputStream(movie);return true;}
  catch(IOException ex){cancelMovie();return false;}
 }
 @JavascriptInterface public synchronized boolean movieChunk(String b64){
  if(movieStream==null||b64==null||b64.length()>262144)return false;
  try{movieStream.write(android.util.Base64.decode(b64,android.util.Base64.DEFAULT));return true;}
  catch(Exception ex){cancelMovie();return false;}
 }
 @JavascriptInterface public synchronized boolean finishMovie(boolean share){
  if(movieStream==null)return false;
  try{movieStream.close();}catch(IOException ex){cancelMovie();return false;}
  final File file=movie;movie=null;movieStream=null;
  final String ext=file.getName().endsWith(".mp4")?"mp4":"webm";
  runOnUiThread(()->{
   try{
    if(share){
     android.net.Uri uri=android.net.Uri.parse("content://vn.vanco.review.images/"+file.getName());
     Intent send=new Intent(Intent.ACTION_SEND).setType("video/"+ext)
      .putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
     send.setClipData(android.content.ClipData.newRawUri("Shess",uri));
     startActivity(Intent.createChooser(send,"Chia sẻ video"));
    }else{
     pendingMovie=file;
     startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("video/"+ext)
      .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,"Shess."+ext),4);
    }
   }catch(Exception ex){file.delete();pendingMovie=null;Toast.makeText(this,"Không thể mở trình chia sẻ video",Toast.LENGTH_SHORT).show();}
  });
  return true;
 }
 public static class Images extends android.content.ContentProvider{
  public boolean onCreate(){return true;}
  public String getType(android.net.Uri u){
   String n=file(u).getName();
   return n.endsWith(".png")?"image/png":n.endsWith(".mp4")?"video/mp4":"video/webm";
  }
  private File file(android.net.Uri u){
   String n=u.getLastPathSegment();
   if(n==null||!n.matches("[a-f0-9-]{36}[.](png|mp4|webm)"))throw new SecurityException();
   return new File(new File(getContext().getCacheDir(),"reviews"),n);
  }
  public android.os.ParcelFileDescriptor openFile(android.net.Uri uri,String mode)throws FileNotFoundException{
   if(!"r".equals(mode))throw new FileNotFoundException();
   return android.os.ParcelFileDescriptor.open(file(uri),android.os.ParcelFileDescriptor.MODE_READ_ONLY);
  }
  public android.database.Cursor query(android.net.Uri u,String[] p,String s,String[] a,String o){
   android.database.MatrixCursor c=new android.database.MatrixCursor(new String[]{"_display_name","_size"});
   c.addRow(new Object[]{"Shess."+getType(u).split("/")[1],file(u).length()});return c;
  }
  public android.net.Uri insert(android.net.Uri u,android.content.ContentValues v){throw new UnsupportedOperationException();}
  public int update(android.net.Uri u,android.content.ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
  public int delete(android.net.Uri u,String s,String[] a){throw new UnsupportedOperationException();}
 }

 protected void onActivityResult(int a,int b,Intent i){
  super.onActivityResult(a,b,i);
  if(a==4&&pendingMovie!=null){
   final File src=pendingMovie;pendingMovie=null;
   if(b!=RESULT_OK||i==null){src.delete();return;}
   new Thread(()->{
    try(InputStream in=new FileInputStream(src);OutputStream out=getContentResolver().openOutputStream(i.getData())){
     byte[] buf=new byte[65536];int count;
     while((count=in.read(buf))!=-1)out.write(buf,0,count);
    }catch(Exception ex){runOnUiThread(()->Toast.makeText(this,"Không thể lưu video",Toast.LENGTH_LONG).show());}
    finally{src.delete();}
   }).start();
   return;
  }
  if(a==2&&b==RESULT_OK&&pending!=null)try(OutputStream out=getContentResolver().openOutputStream(i.getData())){out.write(pending.getBytes("UTF-8"));}catch(Exception e){Toast.makeText(this,"Lưu không thành công",Toast.LENGTH_LONG).show();}
  if(a==3&&b==RESULT_OK&&picture!=null)try(OutputStream out=getContentResolver().openOutputStream(i.getData())){out.write(picture);}catch(Exception e){Toast.makeText(this,"Lưu ảnh không thành công",Toast.LENGTH_SHORT).show();}
  picture=null;pending=null;
 }
}


