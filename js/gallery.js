let galleryData;
let cssPromise;
let activeGallery;
const lang=()=>document.documentElement.dataset.lang==='en'?'en':'zh';
function loadCSS(){
  cssPromise??=new Promise((resolve,reject)=>{
    const link=document.createElement('link');link.rel='stylesheet';link.href='assets/vendor/gallery/photoswipe.css';link.dataset.photoswipe='';
    link.onload=resolve;link.onerror=()=>{link.remove();cssPromise=null;reject(Error('Gallery stylesheet unavailable'))};
    document.head.append(link);
  });
  return cssPromise;
}
async function data(){
  galleryData??=fetch('assets/data/gallery.json').then(r=>{if(!r.ok)throw Error('Gallery metadata');return r.json()});
  return galleryData;
}
export async function openGallery(clicked){
  if(activeGallery)return;
  const [{default:PhotoSwipe},manifest]=await Promise.all([import('../assets/vendor/gallery/photoswipe.esm.min.js'),data(),loadCSS()]);
  const links=[...document.querySelectorAll('[data-gallery-image]')];
  const dataSource=links.map(link=>{
    const img=link.querySelector('img');
    const item=manifest.items.find(i=>i.id===link.dataset.galleryId);
    const original=item?.original;
    const full=original&&!item.deepZoom?original:null;
    const preview=item?item.previews.at(-1).src:(img.currentSrc||img.src);
    return {src:preview,msrc:item?.previews[1]?.src||img.currentSrc||img.src,originalSrc:full?full.url:(item?null:link.href),width:full?.width||Number(link.dataset.width)||img.naturalWidth,height:full?.height||Number(link.dataset.height)||img.naturalHeight,alt:img.alt,item,link};
  });
  const zh=lang()==='zh';
  const pswp=new PhotoSwipe({
    dataSource,index:links.indexOf(clicked),bgOpacity:.98,showHideAnimationType:'fade',preload:[0,0],
    closeTitle:zh?'关闭':'Close',zoomTitle:zh?'缩放':'Zoom',arrowPrevTitle:zh?'上一张':'Previous',arrowNextTitle:zh?'下一张':'Next',errorMsg:zh?'图片暂时无法加载。':'Image unavailable.',
    initialZoomLevel:'fit',secondaryZoomLevel:2,maxZoomLevel:4,
  });
  let caption;
  function refresh(){
    const current=dataSource[pswp.currIndex];
    if(!current)return;
    // Previews are lightweight; the visible photo upgrades to its original file on demand.
    const img=pswp.currSlide?.content?.element;
    if(current.originalSrc&&img?.tagName==='IMG'&&img.src!==current.originalSrc)img.src=current.originalSrc;
    if(caption)caption.textContent=current.item?current.item.title[lang()]+(zh?' · 拍摄：孔一宸':' · Photography: Yichen Kong'):current.alt;
  }
  pswp.on('uiRegister',()=>{
    pswp.ui.registerElement({name:'caption',order:9,isButton:false,appendTo:'root',onInit:el=>{caption=el;el.className='pswp-caption';refresh()}});
  });
  pswp.on('change',refresh);
  activeGallery=pswp;
  pswp.on('destroy',()=>{activeGallery=null;clicked.focus({preventScroll:true})});
  pswp.init();
}
let viewer,osdPromise;
function loadOSD(){
  if(window.OpenSeadragon)return Promise.resolve();
  osdPromise??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='assets/vendor/gallery/openseadragon.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
  });
  return osdPromise;
}
export async function openPanorama(){
  await loadOSD();
  if(viewer){
    viewer.setVisible(true);
    viewer.forceResize();
    viewer.viewport.goHome(true);
    return;
  }
  viewer=window.OpenSeadragon({
    id:'panorama-viewer',tileSources:'assets/gallery/deepzoom/xining-panorama.dzi',
    showNavigationControl:false,showNavigator:true,navigatorPosition:'BOTTOM_RIGHT',
    navigatorSizeRatio:.15,visibilityRatio:.5,minZoomImageRatio:.9,
    maxZoomPixelRatio:2,animationTime:.4,gestureSettingsTouch:{pinchToZoom:true,flickEnabled:true},
    showFullPageControl:false,
  });
  document.querySelectorAll('[data-panorama]').forEach(button=>button.addEventListener('click',()=>{
    if(button.dataset.panorama==='home')viewer.viewport.goHome();
    else viewer.viewport.zoomBy(button.dataset.panorama==='in'?1.5:1/1.5);
    viewer.viewport.applyConstraints();
  }));
  document.addEventListener('panorama-closed',()=>{viewer?.setVisible(false)});
  document.getElementById('panorama-dialog').addEventListener('close',()=>viewer?.setVisible(false));
  viewer.setVisible(true);
}
