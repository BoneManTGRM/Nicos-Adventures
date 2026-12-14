// The same alpha mask separates front and back powers in the preview and the PNG.
export type Point = {x: number; y: number};
export type BrushStroke = { hide: boolean; size: number; points: Point[] };
export type Subject = { mask: HTMLCanvasElement; fallback?: boolean };

function sheet(w: number, h: number, limit = 1600) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, limit / Math.max(w,h));
  canvas.width = Math.max(1,Math.round(w*scale));
  canvas.height = Math.max(1,Math.round(h*scale));
  return canvas;
}

// The sample has almost no sky on the left of the helmet. Reframe it once
// on load, using clear areas of the same sky and moonscape to the right.
// All effects, including the starter ball above the palm, use this framing.
export function frameAstronaut(art: HTMLImageElement) {
  const image = sheet(1448,1086);
  const mask = sheet(image.width,image.height);
  const c = image.getContext("2d")!;
  const m = mask.getContext("2d")!;
  const {width:w, height:h} = image;
  c.drawImage(art,748,0,700,490,0,0,w,810);
  // Fade the distant ridge into the sky. The join is behind the suit.
  m.drawImage(art,1008,678,440,408,w/2,665,w/2,h-665);
  m.save();
  m.translate(w,0);
  m.scale(-1,1);
  m.drawImage(art,1017,680,431,406,w/2,633,w/2,h-633);
  m.restore();
  const fade = m.createLinearGradient(0,665,0,718);
  fade.addColorStop(0,"transparent");
  fade.addColorStop(1,"#fff");
  m.globalCompositeOperation = "destination-in";
  m.fillStyle = fade;
  m.fillRect(0,0,w,h);
  c.drawImage(mask,0,0);
  // Warm light on the helmet's left rim.
  const dusk = c.createRadialGradient(93,634,25,93,634,640);
  dusk.addColorStop(0,"#ffa369ee");
  dusk.addColorStop(.38,"#f1538588");
  dusk.addColorStop(.8,"#bf47ab2e");
  dusk.addColorStop(1,"#85358800");
  c.fillStyle = dusk;
  c.fillRect(0,0,w,h);
  let seed = 5737;
  const rand = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for (let i=0;i<480;i++) {
    c.fillStyle = "rgba(227,244,255,"+(.18+rand()*.74)+")";
    c.beginPath();
    c.arc(rand()*w,rand()*680,.45+1.5*rand()**5,0,Math.PI*2);
    c.fill();
  }

  // Hand-traced helmet, headset, pack and individual fingers in original
  // 1448 × 1086 art coordinates. Keep the transparent visor in front, too.
  const silhouette = new Path2D(`
    M 9 1086 L 11 1062 Q -3 1006 29 994 Q 24 951 65 933 Q 66 911 88 881
    L 84 851 Q 70 836 95 771 Q 96 759 109 740 Q 110 727 126 726 Q 144 706 169 701
    L 165 667 Q 139 664 125 630 L 122 615 L 96 594 Q 75 598 60 587
    Q 21 545 20 478 Q 19 468 30 460
    C -19 238 142 26 375 26 C 571 26 730 181 730 380 Q 731 473 677 555
    L 682 564 L 666 619 L 658 631 L 648 631 L 636 650 Q 686 654 697 695
    L 715 731 Q 741 727 754 740 Q 762 724 776 716 Q 777 689 804 671
    Q 808 642 828 631 Q 833 626 845 624 Q 858 611 871 615 L 882 610
    Q 880 597 897 578 L 905 558 Q 907 514 942 514 Q 988 516 969 567
    Q 996 568 1004 565 L 1030 559 Q 1050 549 1060 549 L 1073 540
    C 1097 517 1126 518 1132 538 C 1155 516 1186 520 1194 539
    Q 1233 529 1235 557 L 1234 564 Q 1242 575 1226 588 L 1202 605 Q 1204 617 1168 632
    L 1110 665 L 1082 670 Q 1038 703 1001 703 L 1004 718 L 1001 729
    Q 1007 744 992 761 L 978 780 Q 971 803 954 823 L 938 831
    Q 932 855 913 878 L 867 924 Q 829 972 745 951 L 694 941 L 696 961
    Q 735 966 733 1015 L 730 1056 Q 728 1074 712 1078 L 714 1086 Z`);
  for (const ctx of [m,c]) {
    ctx.save();
    if (ctx === m) {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0,0,w,h);
    }
    ctx.translate(326, h*(1-.835));
    ctx.scale(.835,.835);
    if (ctx === m) {
      ctx.fillStyle = "white";
      ctx.fill(silhouette);
    } else {
      ctx.clip(silhouette);
      ctx.drawImage(art,0,0,w,h);
    }
    ctx.restore();
  }
  return {image, mask};
}

export function portraitGuide(photo: HTMLCanvasElement): Subject {
  // A starting outline for unusual photos or devices without segmentation.
  const mask = sheet(photo.width,photo.height);
  const c = mask.getContext("2d")!;
  const u = Math.min(mask.width,mask.height);
  c.translate(mask.width/2,mask.height*.43);
  c.scale(u,u);
  c.fillStyle = "white";
  c.beginPath();
  c.ellipse(0,-.097,.143,.18,0,0,Math.PI*2);
  c.fill();
  c.fill(new Path2D("M-.07 .01 L-.078 .093 Q-.25 .135 -.27 .194 L-.4 5 L.4 5 L.27 .194 Q.25 .135 .078 .093 L.07 .01 Z"));
  return {mask,fallback:true};
}

export async function photoSubject(photo: HTMLCanvasElement): Promise<Subject> {
  // Some shared PNGs already contain a precise cutout. Prefer its actual alpha.
  const test = sheet(photo.width,photo.height,80);
  const c = test.getContext("2d")!;
  c.drawImage(photo,0,0,test.width,test.height);
  const pixels = c.getImageData(0,0,test.width,test.height).data;
  let clear = 0;
  for (let i=3;i<pixels.length;i+=4) if (pixels[i]<16) clear++;
  if (clear>pixels.length*.01 && clear<pixels.length*.24) return {mask:photo};
  try {
    const {portraitMask} = await import("./portraitMask");
    const mask = await portraitMask(photo);
    if (mask) return {mask};
  } catch { /* The manual brush is available offline even if detection fails. */ }
  return portraitGuide(photo);
}

// Keep brush strokes as normalized paths. Undo stores no copies of a photo.
export function paintMask(mask: HTMLCanvasElement, base: HTMLCanvasElement, edits: BrushStroke[],
  editing: boolean, image: HTMLCanvasElement) {
  const scale = Math.min(1,1600/Math.max(image.width,image.height));
  const width = Math.round(image.width*scale), height = Math.round(image.height*scale);
  if (mask.width !== width || mask.height !== height) {
    mask.width = width;
    mask.height = height;
  }
  const c = mask.getContext("2d")!;
  const {width:w,height:h} = mask;
  c.globalCompositeOperation = "source-over";
  c.clearRect(0,0,w,h);
  c.drawImage(base,0,0,w,h);
  c.lineCap = c.lineJoin = "round";
  for (const {hide,size,points} of edits) {
    c.globalCompositeOperation = hide ? "source-over" : "destination-out";
    c.lineWidth = size*Math.min(w,h)/100;
    c.beginPath();
    c.moveTo(points[0].x*w,points[0].y*h);
    if (points.length === 1) c.lineTo(points[0].x*w+.01,points[0].y*h);
    else for (let i=1;i<points.length;i++) c.lineTo(points[i].x*w,points[i].y*h);
    c.stroke();
  }
  if (editing) {
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#00eab6";
    c.fillRect(0,0,w,h);
  }
}
