# Builds small image sheets and measured color metadata from existing thumbnails.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$source = @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
public class CiviAtlasBuilder {
    Bitmap cover, full; Graphics cg, fg; string folder; int page=-1;
    public CiviAtlasBuilder(string target) { folder=target; }
    void Save() {
        if(cover==null)return;
        cg.Dispose();fg.Dispose();
        cover.Save(System.IO.Path.Combine(folder,"cover-"+page+".jpg"),ImageFormat.Jpeg);
        full.Save(System.IO.Path.Combine(folder,"full-"+page+".jpg"),ImageFormat.Jpeg);
        cover.Dispose();full.Dispose();cover=null;
    }
    public double[] Add(string file,int index,int count) {
        int next=index/1024,slot=index%1024;
        if(next!=page){
            Save();page=next;int rows=(Math.Min(1024,count-page*1024)+31)/32;
            cover=new Bitmap(2048,rows*64);full=new Bitmap(2048,rows*64);
            cg=Graphics.FromImage(cover);fg=Graphics.FromImage(full);
            cg.Clear(Color.FromArgb(19,28,32));fg.Clear(Color.FromArgb(19,28,32));
            cg.InterpolationMode=fg.InterpolationMode=InterpolationMode.HighQualityBicubic;
        }
        using(var image=Image.FromFile(file)){
            float side=Math.Min(image.Width,image.Height);int x=slot%32*64,y=slot/32*64;
            var crop=new RectangleF((image.Width-side)/2,(image.Height-side)/2,side,side);
            cg.DrawImage(image,new Rectangle(x,y,64,64),crop,GraphicsUnit.Pixel);
            float fit=64f/Math.Max(image.Width,image.Height),w=image.Width*fit,h=image.Height*fit;
            fg.DrawImage(image,new RectangleF(x+(64-w)/2,y+(64-h)/2,w,h));
            using(var sample=new Bitmap(24,24)){
                using(var g=Graphics.FromImage(sample))g.DrawImage(image,new Rectangle(0,0,24,24),crop,GraphicsUnit.Pixel);
                int[] bins=new int[4096],rs=new int[4096],gs=new int[4096],bs=new int[4096];
                int sumR=0,sumG=0,sumB=0,n=0,colored=0,best=0;
                for(int sy=2;sy<22;sy++)for(int sx=2;sx<22;sx++){
                    Color c=sample.GetPixel(sx,sy);sumR+=c.R;sumG+=c.G;sumB+=c.B;n++;
                    int max=Math.Max(c.R,Math.Max(c.G,c.B)),min=Math.Min(c.R,Math.Min(c.G,c.B));
                    if(max<24||max-min<max*.18)continue;
                    int key=(c.R>>4)*256+(c.G>>4)*16+(c.B>>4);
                    bins[key]++;rs[key]+=c.R;gs[key]+=c.G;bs[key]+=c.B;colored++;
                    if(bins[key]>bins[best])best=key;
                }
                Color dominant=colored>=n*.12&&bins[best]>0?Color.FromArgb(rs[best]/bins[best],gs[best]/bins[best],bs[best]/bins[best]):Color.FromArgb(sumR/n,sumG/n,sumB/n);
                double hi=Math.Max(dominant.R,Math.Max(dominant.G,dominant.B))/255.0,lo=Math.Min(dominant.R,Math.Min(dominant.G,dominant.B))/255.0;
                return new double[]{dominant.R,dominant.G,dominant.B,dominant.GetHue(),hi==0?0:(hi-lo)/hi,(hi+lo)/2};
            }
        }
    }
    public void Finish(){Save();}
}
'@
$refs = @([System.Drawing.Bitmap].Assembly.Location, [System.Drawing.Color].Assembly.Location)
$refs += @(Get-ChildItem -LiteralPath $PSHOME -Filter 'System.Private.Windows*.dll' | ForEach-Object FullName)
Add-Type -TypeDefinition $source -ReferencedAssemblies $refs
$root = Split-Path -Parent $PSScriptRoot
$folder = Join-Path $root 'assets/atlas'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$records = Get-Content -LiteralPath (Join-Path $root 'data/official-collection.json') -Raw -Encoding utf8 | ConvertFrom-Json
$builder = [CiviAtlasBuilder]::new($folder)
$tiles = [ordered]@{}
for ($index=0; $index -lt $records.Count; $index++) {
    $record = $records[$index]
    $color = $builder.Add((Join-Path $root $record.thumbnail),$index,$records.Count)
    $tiles[$record.id] = @{sheet=[int][Math]::Floor($index/1024);slot=$index%1024;rgb=@([int]$color[0],[int]$color[1],[int]$color[2]);hue=[Math]::Round($color[3],3);saturation=[Math]::Round($color[4],4);lightness=[Math]::Round($color[5],4);source=$record.thumbnail}
    if ($index % 1000 -eq 0) { Write-Output "Processed $index / $($records.Count)" }
}
$builder.Finish()
$pages = [int][Math]::Ceiling($records.Count/1024)
$manifest = [ordered]@{version=1;tileSize=64;sheetColumns=32;count=$records.Count;method='Central square crop; 16-level RGB histogram over 20x20 central pixels; saturation>=0.18 and chromatic coverage>=0.12; otherwise mean RGB';cover=@(0..($pages-1)|ForEach-Object{"assets/atlas/cover-$_.jpg"});full=@(0..($pages-1)|ForEach-Object{"assets/atlas/full-$_.jpg"});tiles=$tiles}
$manifest | ConvertTo-Json -Depth 6 -Compress | Set-Content -LiteralPath (Join-Path $root 'data/image-atlas.json') -Encoding utf8
Write-Output "Built $($records.Count) image tiles in $pages sheets per display mode."
