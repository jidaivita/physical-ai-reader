
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-room]');
  if(a){e.preventDefault();parent.room.goto(a.dataset.room);return}
  if(e.target.closest('a.skip')){e.preventDefault();document.querySelector('#main').focus()}
},true)
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();parent.room.find()}
})

