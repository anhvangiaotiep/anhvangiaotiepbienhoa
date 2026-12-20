
(()=>{if(!document.getElementById('funGrid'))return;
 const $fun=id=>document.getElementById(id);
 const escFun=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const people=['Mia','Tom','Ben','Lucy','Sam','Anna','Leo','Nina','Jack','Lily'];
 const objects=['a talking sandwich','a sleepy alarm clock','a very polite robot','a dancing umbrella','a tiny dinosaur','a clever cat','a confused teacher','a flying pancake','a grumpy phone','a magic pencil'];
 const places=['at the bus stop','in the classroom','at a little café','in the supermarket','at the office','on the beach','in the library','at the train station','in the kitchen','during an online meeting'];
 const storyLines=[
  (p,o,l)=>`${p} met ${o} ${l}. “Are you hungry?” asked ${p}. “No,” it replied, “I am just practicing my food vocabulary!” Everyone laughed, and ${p} learned a new word: delicious.`,
  (p,o,l)=>`One morning ${p} took ${o} ${l}. It suddenly said, “Good morning!” ${p} shouted, “You can talk?” The object answered, “Of course. I have been listening to your English lessons!”`,
  (p,o,l)=>`${p} was late ${l}. ${o} offered a lift. “Where is your car?” asked ${p}. “I am the car,” it said proudly. They arrived late, but with excellent pronunciation.`,
  (p,o,l)=>`${p} asked ${o} ${l}, “Can you help me study?” It replied, “Certainly. Repeat after me: I am brilliant.” ${p} repeated it ten times and finally believed it.`,
  (p,o,l)=>`${p} saw ${o} ${l} and asked, “What are you doing?” “Learning English,” it said. “Why?” “Because my dreams are bigger than my dictionary!”`
 ];
 const poemThemes=[
  ['A little step, a little smile,','Can take you many a mile.','Mỗi bước nhỏ cùng nụ cười có thể đưa ta đi thật xa.'],
  ['Rain may fall and clouds may stay,','A bright new thought can light the day.','Mưa có thể rơi, mây có thể còn, một suy nghĩ tích cực vẫn thắp sáng ngày mới.'],
  ['Read a line and speak it clear,','A stronger voice is growing here.','Đọc một dòng, nói thật rõ; giọng nói tự tin đang lớn dần.'],
  ['Mistakes are stars along the way,','They show you how to shine one day.','Lỗi sai là những vì sao trên hành trình, giúp bạn tỏa sáng một ngày nào đó.'],
  ['Little words can open doors,','Learning gives you so much more.','Từ ngữ nhỏ mở cánh cửa lớn; học tập mang đến nhiều điều hơn.']
 ];
 const paragraphs=[
  ['A good day does not need to be perfect. It only needs one useful thing, one kind word, and one small step forward. Learn a little English today, and let tomorrow become easier.','Một ngày tốt đẹp không cần hoàn hảo. Chỉ cần một điều hữu ích, một lời tử tế và một bước tiến nhỏ. Học một chút tiếng Anh hôm nay để ngày mai dễ dàng hơn.'],
  ['When you learn a new word, use it in a sentence. When you learn a sentence, say it aloud. Language grows through practice, not through fear of making mistakes.','Khi học từ mới, hãy đặt câu. Khi học câu mới, hãy đọc thành tiếng. Ngôn ngữ tiến bộ nhờ luyện tập, không phải nhờ sợ mắc lỗi.'],
  ['A helpful friend listens before giving advice. A good language learner listens before speaking. Pay attention to sounds, rhythm, and meaning; then try again with confidence.','Người bạn tốt lắng nghe trước khi khuyên. Người học ngôn ngữ tốt lắng nghe trước khi nói. Hãy chú ý âm thanh, nhịp điệu và ý nghĩa, rồi tự tin thử lại.'],
  ['Time is a quiet teacher. Ten minutes of focused practice every day can become a powerful habit. Keep your notebook close and your curiosity even closer.','Thời gian là người thầy thầm lặng. Mười phút tập trung mỗi ngày có thể thành thói quen mạnh mẽ. Hãy để sổ tay bên cạnh và sự tò mò gần hơn nữa.'],
  ['A smile is a simple way to start a conversation. Ask a question, listen carefully, and show interest. Real communication is about connecting with people.','Nụ cười là cách đơn giản để bắt đầu trò chuyện. Hãy hỏi, lắng nghe và thể hiện sự quan tâm. Giao tiếp thực sự là kết nối con người.']
 ];
 const songThemes=[
  ['Clap your hands, one, two, three,','English words are fun for me!','Vỗ tay nào, một hai ba, từ tiếng Anh thật vui với ta!'],
  ['Step by step and day by day,','I can learn in my own way!','Từng bước nhỏ, mỗi ngày qua, tôi học theo cách của riêng ta!'],
  ['Hello, hello, how are you?','I feel great, and so do you!','Xin chào, bạn khỏe không? Tôi thấy tuyệt, bạn cũng thế!'],
  ['Read it, say it, sing it loud,','Learning makes me feel so proud!','Đọc lên, nói lên, hát vang, học tập khiến tôi tự hào!'],
  ['Try again, do not hide,','Brave new words are by your side!','Thử lại nhé, đừng lùi bước, từ mới dũng cảm luôn bên bạn!']
 ];
 const wisdom=[
  ['Practice makes progress.','Luyện tập tạo nên tiến bộ.','Câu châm ngôn học tập'],
  ['A journey of a thousand miles begins with a single step.','Hành trình nghìn dặm bắt đầu từ một bước chân.','Lão Tử – bản dịch phổ biến'],
  ['Where there is a will, there is a way.','Nơi nào có ý chí, nơi đó có con đường.','Tục ngữ tiếng Anh'],
  ['Actions speak louder than words.','Hành động có sức thuyết phục hơn lời nói.','Tục ngữ tiếng Anh'],
  ['Better late than never.','Muộn còn hơn không.','Tục ngữ tiếng Anh'],
  ['Every cloud has a silver lining.','Trong khó khăn vẫn có tia hy vọng.','Tục ngữ tiếng Anh'],
  ['Knowledge is power.','Tri thức là sức mạnh.','Câu nói phổ biến'],
  ['The secret of getting ahead is getting started.','Bí quyết để tiến lên là bắt đầu.','Mark Twain – thường được dẫn lại']
 ];
 const topics=['kindness','patience','curiosity','teamwork','honesty','courage','practice','friendship','hope','time'];
 const vocab=[['curious','tò mò'],['brave','can đảm'],['improve','cải thiện'],['practice','luyện tập'],['kindness','lòng tốt'],['confident','tự tin'],['journey','hành trình'],['delicious','ngon'],['polite','lịch sự'],['proud','tự hào']];
 const funData=[];
 for(let i=0;i<200;i++){
  let p=people[i%10],o=objects[Math.floor(i/10)%10],l=places[(i*3)%10];
  funData.push({id:'story-'+i,cat:'😂 Chuyện hài',emoji:['😂','🤭','🐸','🤖','🐱'][i%5],title:`${p} và ${o} – tập ${i+1}`,vi:`${p} có một cuộc gặp gỡ bất ngờ ${l.replace('at ','ở ').replace('in ','trong ').replace('on ','trên ').replace('during ','trong lúc ')}. Câu chuyện nhắc chúng ta học từ mới bằng nụ cười.`,vocab:`${vocab[i%vocab.length][0]} = ${vocab[i%vocab.length][1]} · ${vocab[(i+3)%10][0]} = ${vocab[(i+3)%10][1]}`,en:storyLines[i%storyLines.length](p,o,l)+[' The sandwich asked for a grammar lesson.',' The robot gave everyone homework: smile twice!',' The cat became the class monitor.',' They celebrated with a very small pizza.',' The alarm clock finally learned to relax.',' Everyone agreed that laughter is excellent practice.',' The teacher gave the joke an A-plus.',' The pancake landed safely on the vocabulary page.',' The phone promised to stop autocorrecting every word.',' They went home speaking fluent giggles.'][i%10],lesson:'Bài học: Đừng ngại nói tiếng Anh – đôi khi một lỗi nhỏ tạo nên một câu chuyện lớn!'});
 }
 for(let i=0;i<200;i++){
  let t=poemThemes[i%poemThemes.length],n=topics[Math.floor(i/20)%topics.length];
  funData.push({id:'poem-'+i,cat:'📝 Thơ & vần điệu',emoji:['✍️','🌈','⭐','🌻','🦋'][i%5],title:`Vần điệu ${n} #${i+1}`,en:t[0]+'\n'+t[1]+`\nLet ${n} grow in all you do.`,vi:t[2]+' Hãy nuôi dưỡng '+n+' trong mọi việc bạn làm.',vocab:`${n} = ${n==='kindness'?'lòng tốt':n==='patience'?'sự kiên nhẫn':n==='curiosity'?'sự tò mò':n==='teamwork'?'làm việc nhóm':n==='honesty'?'sự trung thực':n==='courage'?'lòng can đảm':n==='practice'?'sự luyện tập':n==='friendship'?'tình bạn':n==='hope'?'hy vọng':'thời gian'}`,lesson:'Đọc theo nhịp, nhấn vào từ cuối mỗi dòng để luyện ngữ điệu.'});
 }
 for(let i=0;i<200;i++){
  let t=paragraphs[i%paragraphs.length],topic=topics[Math.floor(i/20)%topics.length];
  funData.push({id:'para-'+i,cat:'📖 Đoạn văn ngắn',emoji:['📚','☕','🌱','💬','🧠'][i%5],title:`Một phút suy ngẫm: ${topic} #${i+1}`,en:t[0]+' '+['Choose one kind action today.','A calm mind can find a way.','Your next try can be better.','Share what you learn with a friend.','Take a breath and begin again.','Every question helps you grow.','Notice the good around you.','Make time for what matters.','Small habits build strong skills.','Keep your wonderful curiosity alive.'][i%10],vi:t[1],vocab:`${topic} · ${vocab[(i+2)%10][0]} = ${vocab[(i+2)%10][1]}`,lesson:'Thử tóm tắt đoạn văn bằng một câu tiếng Anh của riêng bạn.'});
 }
 for(let i=0;i<200;i++){
  let t=songThemes[i%songThemes.length],topic=topics[Math.floor(i/20)%topics.length];
  funData.push({id:'song-'+i,cat:'🎵 Bài hát mini',emoji:['🎤','🎸','🎹','🥁','🎶'][i%5],title:`English mini song: ${topic} #${i+1}`,en:t[0]+'\n'+t[1]+'\nI learn with joy, and I sing it through!',vi:t[2]+' Tôi học trong niềm vui và hát vang điều đó!',vocab:`${topic} · ${vocab[(i+4)%10][0]} = ${vocab[(i+4)%10][1]}`,lesson:'Vỗ tay theo nhịp, hát chậm trước rồi tăng tốc. Lời mới biên soạn cho website.'});
 }
 for(let i=0;i<200;i++){
  let w=wisdom[i%wisdom.length],topic=topics[Math.floor(i/20)%topics.length];
  let extra=['Small steps matter.','Keep learning every day.','Your effort will grow.','Be kind to yourself.','Start where you are.'][Math.floor(i/40)%5];
  funData.push({id:'wisdom-'+i,cat:'💡 Danh ngôn & châm ngôn',emoji:['💡','🏆','🧭','❤️','🌟'][i%5],title:`Lời hay về ${topic} #${i+1}`,en:w[0]+' '+extra+` ${topic} makes the lesson real.`,vi:w[1]+' '+({ 'Small steps matter.':'Những bước nhỏ đều có ý nghĩa.','Keep learning every day.':'Hãy học mỗi ngày.','Your effort will grow.':'Nỗ lực của bạn sẽ đơm hoa.','Be kind to yourself.':'Hãy tử tế với chính mình.','Start where you are.':'Hãy bắt đầu từ nơi bạn đang đứng.'}[extra]),vocab:`${w[2]} · ${vocab[(i+1)%10][0]} = ${vocab[(i+1)%10][1]}`,lesson:'Hãy chọn một câu yêu thích và áp dụng vào cuộc sống hôm nay.'});
 }
 const savedKey='englishFunFavorites_v1';
 let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]'))}catch(e){}
 let page=0,activeCat='';
 const pageSize=9;
 const categories=['😂 Chuyện hài','📝 Thơ & vần điệu','📖 Đoạn văn ngắn','🎵 Bài hát mini','💡 Danh ngôn & châm ngôn'];
 while($fun('funCategory').options.length>1)$fun('funCategory').remove(1);categories.forEach(c=>{let op=document.createElement('option');op.value=c;op.textContent=c;$fun('funCategory').appendChild(op)});
 function filtered(){
  const q=$fun('funSearch').value.toLowerCase().trim(),cat=$fun('funCategory').value,view=$fun('funView').value;
  return funData.filter(x=>(!cat||x.cat===cat)&&(!activeCat||x.cat===activeCat)&&(view!=='saved'||saved.has(x.id))&&(!q||[x.title,x.en,x.vi,x.vocab,x.lesson].join(' ').toLowerCase().includes(q)));
 }
 function speak(text){
  if(!('speechSynthesis' in window)){alert('Trình duyệt chưa hỗ trợ đọc văn bản.');return}
  speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.88;speechSynthesis.speak(u);
 }
 function render(){
  const arr=filtered(),max=Math.max(1,Math.ceil(arr.length/pageSize));page=Math.min(page,max-1);
  const slice=arr.slice(page*pageSize,(page+1)*pageSize);
  $fun('funCount').textContent=`Hiển thị ${slice.length} / ${arr.length} nội dung · Tổng cộng ${funData.length.toLocaleString('vi-VN')} nội dung`;
  $fun('funPage').textContent=`Trang ${page+1} / ${max}`;
  $fun('funPrev').disabled=page===0;$fun('funNext').disabled=page>=max-1;
  $fun('funGrid').innerHTML=slice.length?slice.map(x=>`<article class="fun-card"><div class="fun-card-top"><span class="fun-emoji">${x.emoji}</span><span class="fun-type">${escFun(x.cat.replace(/^[^ ]+ /,''))}</span></div><h3>${escFun(x.title)}</h3><div class="fun-en">${escFun(x.en)}</div><div class="fun-vi">${escFun(x.vi)}</div><div class="fun-vocab">📘 ${escFun(x.vocab)}</div><div class="fun-lesson">✨ ${escFun(x.lesson)}</div><div class="fun-card-actions"><button class="listen" data-speak="${escFun(x.id)}">🔊 Nghe đọc</button><button class="save ${saved.has(x.id)?'saved':''}" data-save="${escFun(x.id)}">${saved.has(x.id)?'💖 Đã lưu':'♡ Lưu lại'}</button></div></article>`).join(''):'<div class="fun-empty">🙈 Chưa tìm thấy nội dung phù hợp. Hãy thử từ khóa khác nhé!</div>';
  $fun('funGrid').querySelectorAll('[data-speak]').forEach(b=>b.addEventListener('click',()=>{let x=funData.find(v=>v.id===b.dataset.speak);if(x)speak(x.en)}));
  $fun('funGrid').querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',()=>{let id=b.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch(e){}render()}));
 }
 $fun('funSearch').addEventListener('input',()=>{page=0;render()});
 $fun('funCategory').addEventListener('change',()=>{activeCat='';document.querySelectorAll('.fun-tab').forEach(b=>b.classList.toggle('active',b.dataset.cat===''));page=0;render()});
 $fun('funView').addEventListener('change',()=>{page=0;render()});
 document.querySelectorAll('.fun-tab').forEach(b=>b.addEventListener('click',()=>{activeCat=b.dataset.cat;$fun('funCategory').value='';$fun('funView').value='all';document.querySelectorAll('.fun-tab').forEach(x=>x.classList.toggle('active',x===b));page=0;render()}));
 $fun('funPrev').onclick=()=>{page--;render()};$fun('funNext').onclick=()=>{page++;render()};
 function randomItem(shouldSpeak){let x=funData[Math.floor(Math.random()*funData.length)];$fun('funDailyText').innerHTML=`<b>${escFun(x.title)}</b><br>${escFun(x.en.replace(/\n/g,' · '))}`;if(shouldSpeak)speak(x.en)}
 $fun('funRandom').onclick=()=>randomItem(true);
 randomItem(false);render();
})();
