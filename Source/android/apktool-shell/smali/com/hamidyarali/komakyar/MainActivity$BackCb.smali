.class Lcom/hamidyarali/komakyar/MainActivity$BackCb;
.super Ljava/lang/Object;
.implements Landroid/webkit/ValueCallback;

.field final a:Lcom/hamidyarali/komakyar/MainActivity;

.method constructor <init>(Lcom/hamidyarali/komakyar/MainActivity;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/hamidyarali/komakyar/MainActivity$BackCb;->a:Lcom/hamidyarali/komakyar/MainActivity;
    return-void
.end method

# JS returns one of 'exit' | 'game' | 'menu' | 'busy' (JSON-quoted). Only 'exit' (or no answer) closes the app.
.method public onReceiveValue(Ljava/lang/Object;)V
    .locals 3
    if-eqz p1, :cond_exit
    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;
    move-result-object v0
    const-string v1, "exit"
    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z
    move-result v1
    if-nez v1, :cond_exit
    const-string v1, "null"
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-nez v1, :cond_exit
    return-void
    :cond_exit
    iget-object v0, p0, Lcom/hamidyarali/komakyar/MainActivity$BackCb;->a:Lcom/hamidyarali/komakyar/MainActivity;
    invoke-virtual {v0}, Landroid/app/Activity;->finish()V
    return-void
.end method
