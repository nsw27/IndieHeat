const assert=require('node:assert/strict');

// Select a named preview through the same controller as the arrows, then
// use the real, visible confirmation button for the action.
async function previewMove(page,key) {
  const found=await page.evaluate(key=>{
    const box=document.getElementById('choices');
    const card=Array.from(box.querySelectorAll('button[data-move]')).find(el=>el.dataset.move===key);
    const picker=box.querySelector('.match-call-pages');
    if(!card || !picker?.reveal)return false;
    picker.reveal(card);
    return true;
  },key);
  assert.ok(found,'Move not in the picker: '+key);
  return page.locator('#choices .move-slide-card:not([hidden])');
}
const confirmMove=page=>page.locator('#choices .move-slide-confirm').click();
async function chooseMove(page,key){
  await previewMove(page,key);
  await confirmMove(page);
}
module.exports={previewMove,confirmMove,chooseMove};
