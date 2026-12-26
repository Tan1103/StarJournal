// The calendar can be opened directly or as a filtered statistics drill-down.
function parentView(mode,origin,fromStats){
  if(mode==='memory') return origin
  if(mode==='days' && fromStats) return 'review'
  if(mode==='review' || mode==='days' || mode==='favorites') return 'hub'
  if(mode==='hub' || mode==='pick') return 'home'
  return 'atlas'
}
function vertical(mode,direction,past){
  if(direction==='up'){
    if(mode==='atlas') return past?'atlas':'home'
    if(mode==='home') return 'hub'
  }
  if(direction==='down'){
    if(mode==='atlas') return past?'atlas':''
    return 'back'
  }
  return ''
}
export { parentView, vertical }
