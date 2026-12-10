$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$previewSource = @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
public static class CiviAtlasPreview {
    public static void Build(string folder,int[] positions,string destination){
        var sheets=new Image[5];
        try{
            for(int i=0;i<sheets.Length;i++)sheets[i]=Image.FromFile(System.IO.Path.Combine(folder,"cover-"+i+".jpg"));
            using(var output=new Bitmap(1280,((positions.Length+79)/80)*16)){
                using(var g=Graphics.FromImage(output)){
                    g.Clear(Color.FromArgb(19,28,32));g.InterpolationMode=InterpolationMode.HighQualityBicubic;
                    for(int i=0;i<positions.Length;i++){
                        int page=positions[i]/1024,slot=positions[i]%1024;
                        g.DrawImage(sheets[page],new Rectangle(i%80*16,i/80*16,16,16),new Rectangle(slot%32*64,slot/32*64,64,64),GraphicsUnit.Pixel);
                    }
                }
                output.Save(destination,ImageFormat.Jpeg);
            }
        }finally{foreach(var image in sheets)if(image!=null)image.Dispose();}
    }
}
'@
$refs=@([System.Drawing.Bitmap].Assembly.Location,[System.Drawing.Color].Assembly.Location)
$refs+=@(Get-ChildItem -LiteralPath $PSHOME -Filter 'System.Private.Windows*.dll'|ForEach-Object FullName)
Add-Type -TypeDefinition $previewSource -ReferencedAssemblies $refs
$projectRoot=Split-Path -Parent $PSScriptRoot
$sortCode=@'
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.argv[1];
const {orderAtlas}=await import(pathToFileURL(path.join(root,'atlas-model.js')));
const data=JSON.parse(fs.readFileSync(path.join(root,'data/official-collection.json'),'utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'data/image-atlas.json'),'utf8'));
console.log(JSON.stringify(orderAtlas(data,manifest.tiles).map(x=>manifest.tiles[x.id].sheet*1024+manifest.tiles[x.id].slot)));
'@
$positions=(& node --input-type=module -e $sortCode $projectRoot)|ConvertFrom-Json
[CiviAtlasPreview]::Build((Join-Path $projectRoot 'assets/atlas'),[int[]]$positions,(Join-Path $projectRoot 'assets/atlas/overview-color.jpg'))
Write-Output "Built color-ordered overview from all $($positions.Count) records."
