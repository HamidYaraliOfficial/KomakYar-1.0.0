.class Lcom/hamidyarali/komakyar/MainActivity$Bridge;
.super Ljava/lang/Object;

.field final a:Lcom/hamidyarali/komakyar/MainActivity;

.method constructor <init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->a:Lcom/hamidyarali/komakyar/MainActivity;
    return-void
.end method

.method private post(ILjava/lang/String;)V
    .locals 3
    iget-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->a:Lcom/hamidyarali/komakyar/MainActivity;
    new-instance v1, Lcom/hamidyarali/komakyar/MainActivity$Task;
    invoke-direct {v1, v0, p1, p2}, Lcom/hamidyarali/komakyar/MainActivity$Task;-><init>(Lcom/hamidyarali/komakyar/MainActivity;ILjava/lang/String;)V
    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V
    return-void
.end method

# Opens the phone dialer only (ACTION_DIAL). The call is never placed without the user pressing call.
.method public dial(Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    const/4 v0, 0x1
    invoke-direct {p0, v0, p1}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->post(ILjava/lang/String;)V
    return-void
.end method

# Opens the system share sheet with plain text. Nothing is sent without user action.
.method public share(Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    const/4 v0, 0x2
    invoke-direct {p0, v0, p1}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->post(ILjava/lang/String;)V
    return-void
.end method

.method public print(Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    const/4 v0, 0x3
    invoke-direct {p0, v0, p1}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->post(ILjava/lang/String;)V
    return-void
.end method

.method public keepOn(Z)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    invoke-static {p1}, Ljava/lang/String;->valueOf(Z)Ljava/lang/String;
    move-result-object v1
    const/4 v0, 0x4
    invoke-direct {p0, v0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->post(ILjava/lang/String;)V
    return-void
.end method

.method public exit()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    const/4 v0, 0x5
    const/4 v1, 0x0
    invoke-direct {p0, v0, v1}, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->post(ILjava/lang/String;)V
    return-void
.end method

# Real torch (CameraManager.setTorchMode, no CAMERA permission needed). Returns false if unavailable -> JS falls back to screen light.
.method public torch(Z)Z
    .locals 8
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    :try_start_0
    iget-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity$Bridge;->a:Lcom/hamidyarali/komakyar/MainActivity;
    const-string v1, "camera"
    invoke-virtual {v0, v1}, Landroid/app/Activity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;
    move-result-object v1
    check-cast v1, Landroid/hardware/camera2/CameraManager;
    invoke-virtual {v1}, Landroid/hardware/camera2/CameraManager;->getCameraIdList()[Ljava/lang/String;
    move-result-object v2
    const/4 v3, 0x0
    array-length v4, v2
    :loop
    if-ge v3, v4, :none
    aget-object v5, v2, v3
    invoke-virtual {v1, v5}, Landroid/hardware/camera2/CameraManager;->getCameraCharacteristics(Ljava/lang/String;)Landroid/hardware/camera2/CameraCharacteristics;
    move-result-object v6
    sget-object v7, Landroid/hardware/camera2/CameraCharacteristics;->FLASH_INFO_AVAILABLE:Landroid/hardware/camera2/CameraCharacteristics$Key;
    invoke-virtual {v6, v7}, Landroid/hardware/camera2/CameraCharacteristics;->get(Landroid/hardware/camera2/CameraCharacteristics$Key;)Ljava/lang/Object;
    move-result-object v6
    if-eqz v6, :next
    check-cast v6, Ljava/lang/Boolean;
    invoke-virtual {v6}, Ljava/lang/Boolean;->booleanValue()Z
    move-result v6
    if-eqz v6, :next
    invoke-virtual {v1, v5, p1}, Landroid/hardware/camera2/CameraManager;->setTorchMode(Ljava/lang/String;Z)V
    const/4 v0, 0x1
    return v0
    :next
    add-int/lit8 v3, v3, 0x1
    goto :loop
    :none
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    const/4 v0, 0x0
    return v0
    :catch_0
    move-exception v0
    const/4 v0, 0x0
    return v0
.end method
