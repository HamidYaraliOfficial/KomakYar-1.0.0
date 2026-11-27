.class Lcom/hamidyarali/komakyar/MainActivity$Client;
.super Landroid/webkit/WebViewClient;

.field final a:Lcom/hamidyarali/komakyar/MainActivity;

.method constructor <init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    .locals 0
    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
    iput-object p1, p0, Lcom/hamidyarali/komakyar/MainActivity$Client;->a:Lcom/hamidyarali/komakyar/MainActivity;
    return-void
.end method

# Only the virtual origin may load; every other navigation is swallowed (the app has no network).
.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 3
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
    move-result-object v0
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v0
    const-string v1, "appassets.androidplatform.net"
    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :block
    const/4 v0, 0x0
    return v0
    :block
    const/4 v0, 0x1
    return v0
.end method

# Serves https://appassets.androidplatform.net/<path> from assets/www/<path>. No network is used.
.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 7
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
    move-result-object v0
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v1
    const-string v2, "appassets.androidplatform.net"
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-nez v1, :host_ok
    const/16 v0, 0x193
    const-string v1, "Forbidden"
    invoke-direct {p0, v0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Client;->err(ILjava/lang/String;)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0

    :host_ok
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;
    move-result-object v1
    if-eqz v1, :root
    const-string v2, "/"
    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v2
    if-nez v2, :root
    goto :have
    :root
    const-string v1, "/index.html"
    :have
    const-string v2, ".."
    invoke-virtual {v1, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z
    move-result v2
    if-eqz v2, :ok
    const/16 v0, 0x190
    const-string v1, "Bad Request"
    invoke-direct {p0, v0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Client;->err(ILjava/lang/String;)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0

    :ok
    :try_start_0
    new-instance v2, Ljava/lang/StringBuilder;
    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V
    const-string v3, "www"
    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v2
    iget-object v3, p0, Lcom/hamidyarali/komakyar/MainActivity$Client;->a:Lcom/hamidyarali/komakyar/MainActivity;
    invoke-virtual {v3}, Landroid/app/Activity;->getAssets()Landroid/content/res/AssetManager;
    move-result-object v3
    invoke-virtual {v3, v2}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;
    move-result-object v3
    invoke-direct {p0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Client;->mime(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v4
    new-instance v5, Landroid/webkit/WebResourceResponse;
    const-string v6, "UTF-8"
    invoke-direct {v5, v4, v6, v3}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    return-object v5

    :catch_0
    move-exception v2
    const/16 v0, 0x194
    const-string v1, "Not Found"
    invoke-direct {p0, v0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Client;->err(ILjava/lang/String;)Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0
.end method

.method private err(ILjava/lang/String;)Landroid/webkit/WebResourceResponse;
    .locals 8
    new-instance v0, Landroid/webkit/WebResourceResponse;
    const-string v1, "text/plain"
    const-string v2, "UTF-8"
    move v3, p1
    move-object v4, p2
    new-instance v5, Ljava/util/HashMap;
    invoke-direct {v5}, Ljava/util/HashMap;-><init>()V
    const/4 v6, 0x0
    new-array v6, v6, [B
    new-instance v7, Ljava/io/ByteArrayInputStream;
    invoke-direct {v7, v6}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    move-object v6, v7
    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    return-object v0
.end method

.method private mime(Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    const-string v0, ".html"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n0
    const-string v0, "text/html"
    return-object v0
    :n0
    const-string v0, ".js"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n1
    const-string v0, "application/javascript"
    return-object v0
    :n1
    const-string v0, ".css"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n2
    const-string v0, "text/css"
    return-object v0
    :n2
    const-string v0, ".json"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n3
    const-string v0, "application/json"
    return-object v0
    :n3
    const-string v0, ".svg"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n4
    const-string v0, "image/svg+xml"
    return-object v0
    :n4
    const-string v0, ".png"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n5
    const-string v0, "image/png"
    return-object v0
    :n5
    const-string v0, ".woff2"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n6
    const-string v0, "font/woff2"
    return-object v0
    :n6
    const-string v0, ".ico"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n7
    const-string v0, "image/x-icon"
    return-object v0
    :n7
    const-string v0, ".txt"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n8
    const-string v0, "text/plain"
    return-object v0
    :n8
    const-string v0, ".webmanifest"
    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :n9
    const-string v0, "application/manifest+json"
    return-object v0
    :n9
    const-string v0, "application/octet-stream"
    return-object v0
.end method
