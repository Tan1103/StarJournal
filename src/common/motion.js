// Smoothly ramp a single part of the transition over its own time window.
function ramp(t,a,b){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

function cancelSlide(page){
  if(page.slideTimer) clearTimeout(page.slideTimer)
  page.slideToken++
  page.crossing=false
  page.slideTimer=0
  page.panelAlpha=1;page.panelY=0
  page.hubOffset=0;page.hubAlpha=1;page.monthAlpha=1
}
function slide(page,type,done){
  cancelSlide(page)
  if(page.hidden) return
  const token=page.slideToken,start=Date.now()
  const panel=type==='enter' || type==='return'
  const duration=type==='leave'?110:type==='month'?160:260
  page.crossing=type==='hub' || type==='today'
  const frame=()=>{
    if(token!==page.slideToken) return
    const u=Math.min(1,Math.max(0,(Date.now()-start)/duration))
    const k=ramp(u,0,1)
    if(panel){
      const ease=1-(1-u)*(1-u)*(1-u)
      page.panelAlpha=.18+.82*k
      page.panelY=Math.round((type==='return'?-38:38)*(1-ease))
    }else if(page.crossing){
      const p=type==='hub'?k:1-k
      page.homeOpacity=1-ramp(p,0,.68)
      page.orbOpacity=1-ramp(p,0,.8)
      page.homeOffset=Math.round(-36*p)
      page.oy=96+page.homeOffset
      page.hubOffset=Math.round(42*(1-p))
      page.hubAlpha=ramp(p,.32,1)
    }else page.monthAlpha=type==='leave'?1-k:k
    if(u<1) page.slideTimer=setTimeout(frame,32)
    else{
      page.crossing=false;page.slideTimer=0
      if(done) done()
    }
  }
  frame()
}
export { ramp, slide, cancelSlide }
