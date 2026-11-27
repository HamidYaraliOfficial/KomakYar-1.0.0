.class public Lcom/hamidyarali/komakyar/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"

.field private web:Landroid/webkit/WebView;

.method public constructor <init>()V
    .locals 0
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 6
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity;->web:Landroid/webkit/WebView;

    const v1, -0xf4e4c6
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v1
    const/4 v2, 0x1
    const/4 v3, 0x0
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
    invoke-virtual {v1, v3}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V
    invoke-virtual {v1, v3}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V
    invoke-virtual {v1, v3}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    new-instance v4, Lcom/hamidyarali/komakyar/MainActivity$Client;
    invoke-direct {v4, p0}, Lcom/hamidyarali/komakyar/MainActivity$Client;-><init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    invoke-virtual {v0, v4}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    new-instance v4, Lcom/hamidyarali/komakyar/MainActivity$Bridge;
    invoke-direct {v4, p0}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;-><init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    const-string v5, "KYBridge"
    invoke-virtual {v0, v4, v5}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V

    const-string v1, "https://appassets.androidplatform.net/index.html"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    return-void
.end method

.method public onBackPressed()V
    .locals 3
    iget-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity;->web:Landroid/webkit/WebView;
    if-nez v0, :cond_web
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V
    return-void
    :cond_web
    new-instance v1, Lcom/hamidyarali/komakyar/MainActivity$BackCb;
    invoke-direct {v1, p0}, Lcom/hamidyarali/komakyar/MainActivity$BackCb;-><init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    const-string v2, "(function(){try{return window.__ic?window.__ic.back():'exit'}catch(e){return 'exit'}})()"
    invoke-virtual {v0, v2, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    return-void
.end method

.method protected onPause()V
    .locals 3
    iget-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity;->web:Landroid/webkit/WebView;
    if-eqz v0, :cond_skip
    const-string v1, "try{window.__ic&&window.__ic.bg&&window.__ic.bg()}catch(e){}"
    const/4 v2, 0x0
    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :cond_skip
    invoke-super {p0}, Landroid/app/Activity;->onPause()V
    return-void
.end method

# op: 1=dial 2=share 3=print 4=keepScreenOn(arg "true"/"false") 5=exit  (always called on the UI thread)
.method public ky(ILjava/lang/String;)V
    .locals 6
    :try_start_0
    packed-switch p1, :sw_data
    goto :done

    :case_dial
    const-string v0, "tel"
    const/4 v1, 0x0
    invoke-static {v0, p2, v1}, Landroid/net/Uri;->fromParts(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;
    move-result-object v0
    new-instance v1, Landroid/content/Intent;
    const-string v2, "android.intent.action.DIAL"
    invoke-direct {v1, v2, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V
    invoke-virtual {p0, v1}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    goto :done

    :case_share
    new-instance v0, Landroid/content/Intent;
    const-string v1, "android.intent.action.SEND"
    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V
    const-string v1, "text/plain"
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;
    const-string v1, "android.intent.extra.TEXT"
    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;
    const/4 v1, 0x0
    invoke-static {v0, v1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;
    move-result-object v0
    invoke-virtual {p0, v0}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    goto :done

    :case_print
    const-string v0, "print"
    invoke-virtual {p0, v0}, Landroid/app/Activity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;
    move-result-object v0
    check-cast v0, Landroid/print/PrintManager;
    iget-object v1, p0, Lcom/hamidyarali/komakyar/MainActivity;->web:Landroid/webkit/WebView;
    invoke-virtual {v1, p2}, Landroid/webkit/WebView;->createPrintDocumentAdapter(Ljava/lang/String;)Landroid/print/PrintDocumentAdapter;
    move-result-object v1
    const/4 v2, 0x0
    invoke-virtual {v0, p2, v1, v2}, Landroid/print/PrintManager;->print(Ljava/lang/String;Landroid/print/PrintDocumentAdapter;Landroid/print/PrintAttributes;)Landroid/print/PrintJob;
    goto :done

    :case_keepon
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;
    move-result-object v0
    const-string v1, "true"
    invoke-virtual {v1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    const/16 v2, 0x80
    if-eqz v1, :cond_clear
    invoke-virtual {v0, v2}, Landroid/view/Window;->addFlags(I)V
    goto :done
    :cond_clear
    invoke-virtual {v0, v2}, Landroid/view/Window;->clearFlags(I)V
    goto :done

    :case_exit
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    :done
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    return-void

    :catch_0
    move-exception v0
    return-void

    :sw_data
    .packed-switch 0x1
        :case_dial
        :case_share
        :case_print
        :case_keepon
        :case_exit
    .end packed-switch
.end method
