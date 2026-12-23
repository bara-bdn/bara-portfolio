// Every click in the prototype. [label or selector, action, options]
// Actions: go:screen  tab:screen (keeps scroll)  ov:modal  pop:popover  close  back  note:text  fn:name
// Selectors start with "@". Options: n = which match, up = climb to a parent at least this tall, row = hover lift.
const TITLES=['Pulang Sebelum Pagi','Second Summer','Neon Harbor Live','Slow Dance Club','Paper Boats at Noon','City Lights Tour','Rooftop Sessions','Lima Sore EP','Garden State of Mind','Midnight Radio'];
const CAMP=new RegExp('^('+TITLES.join('|')+')$'),CAMP_AN=['Pulang Sebelum Pagi','Second Summer','Paper Boats at Noon','Slow Dance Club','City Lights Tour','Skyline'];
const STEPS=[['Campaign basics','s1b'],['Platforms and budget','s2b'],['Ads setup','yt1'],['Audience','s4c'],['Review and launch','rvyt']];
const ACTIVE={an:'an',anyt:'an',anme:'an',antt:'an',anlt:'an',anin:'an',inf:'an',inf1:'an',bal:'bal',bal2:'bal',camp:'camp',cd:'camp',cdyt:'camp',cdme:'camp',cdtt:'camp',cdlt:'camp',cdin:'camp',ar0:'camp',calc:'calc',arp:'arts',arm:'arts',ard:'arts',arts:'arts',mg0:'mg',mgl:'mg',mgp:'mg',set:'set',setE:'set',setN:'set',setL:'set'};
const PARENT={cd:'camp',cdyt:'camp',cdme:'camp',cdtt:'camp',cdlt:'camp',cdin:'camp',inf:'anin',inf1:'anin',ard:'arts',arp:'arts',arm:'arts',mgp:'mgl',arts:'an',ar0:'camp'};
const OBJ=['Awareness','Traffic','Engagement','Mix'].map(t=>[t,'fn:objective']),GEN=['All','Male','Female'].map(t=>[t,'fn:gender']);
const POSTS=k=>[['Select All','tab:'+k,{up:20}],[/^Earliest File/,'ov:vid',{up:40}],['Upload another file','note:Sample files are already uploading']];
const R={
  land:[['Login','go:li1'],['Register','go:su1'],['Register Now!','go:su1'],['Try the demo','go:an'],['Home','fn:toTop'],['Service','fn:toService'],['FAQ','fn:toFaq'],['Contact Us','fn:toContact'],['@[data-go]','fn:open']],
  su1:[['Register','go:ar0'],[/^Already have/,'go:li1'],['Labels','fn:profession']],
  li1:[['Login','go:tf1',{n:1}],['Forgot password?','go:fe1'],[/^Didn/,'go:su1']],
  tf1:[['Verify','go:an']],fe1:[['Send OTP','go:fo1']],fo1:[['Confirm Code','go:fn1']],fn1:[['Confirm Password','ov:fpok',{n:-1}]],
  fpok:[['Back to Login','go:li1'],['@[data-k=x]','go:li1']],
  // analytics
  an:[['Create New Campaign','go:s1b'],['Connect Account','go:set',{up:70}],['See All Projects','go:anin'],['Awareness','fn:metric'],['On going','fn:status'],
    ...CAMP_AN.slice(0,5).map(t=>[t,'go:inf',{up:80,row:1}]),...['Nadira','Kota Pagi','Alea','Halden','Lima Sore'].map(t=>[t,'go:ard',{up:40}])],
  anin:[['Create New Project','go:s1b'],...CAMP_AN.map(t=>[t,'go:inf',{up:100,row:1}])],
  inf:[['See Draft','ov:dr0'],['Open Links','ov:upl'],['See Revision','ov:rev'],['See Report Evidence','ov:evi'],['Nadira','go:ard'],['Download Report','note:Report downloaded'],['Video Drafting (4)','tab:inf1'],['Dashboard','go:an']],
  inf1:[['See Draft','ov:dr0'],['Video Drafting (4)','tab:inf'],['Nadira','go:ard'],['Download Report','note:Report downloaded'],['Dashboard','go:an']],
  // influencer content review
  dr0:[['Approve Video','ov:dr1'],['Approve Caption','ov:dr1'],['Ask For Revision','ov:drv',{n:0}],['Ask For Revision','ov:drc',{n:1}]],
  dr1:[['Yes','ov:dr2'],['Double Check','ov:dr0']],dr2:[['Done','close:Content approved']],
  drv:[['Send Revision Brief','ov:drv2'],['Cancel','ov:dr0'],['Ask For Revision','ov:drc'],['Approve Caption','ov:dr1']],
  drv2:[['Done','close:Revision request sent'],['Ask For Revision','ov:drc'],['Approve Caption','close:Caption approved']],
  drc:[['Send Revision Brief','ov:drc2'],['Cancel','ov:dr0']],drc2:[['Done','close:Revision request sent']],
  rev:[['Approve','close:Revision approved'],['Ask to Change Influencer','close:Request sent to the Sosialoka team']],
  upl:[['Done','close'],['Open in New Tab','note:Opens the published post']],evi:[['Done','close']],
  // campaigns
  camp:[['Create New Campaign','go:s1b'],['Status','fn:fStatus'],['Objective','fn:fObjective'],['Sort By','fn:fSort'],[CAMP,'go:cd',{up:150,row:1}]],
  cd:[['Awareness','fn:metric',{n:-1}],['Edit Campaign','go:rvyt'],['Download Report','note:Report downloaded'],['See Details','tab:cdin'],['Nadira','go:ard'],['Campaign List','go:camp']],
  // campaign builder, five steps, already filled in
  s1b:[['Next','go:s2b'],['Back','back'],['Choose another file','note:Sample track stays selected'],...OBJ],
  s2b:[['Next','go:yt1'],['Back','go:s1b']],
  yt1:[],me2:[...POSTS('me3'),['From Existing Post','tab:mx1',{up:70}]],me3:[...POSTS('me2'),['From Existing Post','tab:mx1',{up:70}]],
  mx1:[['Choose Post','ov:po1'],['Create New Post','tab:me3',{up:70}]],mx2:[['Change Post','ov:po1'],['Create New Post','tab:me3',{up:70}]],
  tt2:[...POSTS('tt3'),['From Existing Post','tab:tx1',{up:70}]],tt3:[...POSTS('tt2'),['From Existing Post','tab:tx1',{up:70}]],
  tx1:[['Choose Post','ov:po3'],['Create New Post','tab:tt3',{up:70}]],tx2:[['Change Post','ov:po3'],['Create New Post','tab:tt3',{up:70}]],
  lt1:[],br1:[],
  vid:[['Change file','close'],['Delete','close:File removed']],
  po1:[['Instagram','ov:po2'],['Select','fn:pickMeta']],po2:[['Facebook','ov:po1'],['Select','fn:pickMeta']],po3:[['Select','fn:pickTikTok']],
  s4c:[...GEN,['Search Map','ov:map1'],['Search and choose multiple location','ov:map1'],['10 KM','fn:radius'],['Search and choose multiple keywords','fn:addKeyword'],['Search and choose your music genre','fn:addGenre'],['Search and choose similar artist','fn:addArtist'],['Generate Keywords','ov:ly1'],['Next','go:rvyt'],['Back','go:yt1']],
  map1:[['10 KM','ov:map2'],['Save','fn:saveMap']],map2:[['Save','fn:saveMap'],['Set Radius For Jakarta','ov:map1']],ly1:[['Generate Keywords','fn:keywords']],
  done:[['Understand','fn:created'],['@[data-k=x]','fn:created']],
  // artists and managers
  ar0:[['Add Your Artist','ov:ad1']],ad1:[['Add Artist','fn:artistAdded'],['Cancel','close'],['Change File','note:Sample photo stays selected']],
  arp:[['Create Campaign','go:s1b'],['Assign to Artist Manager','ov:as2'],['@[data-k=more]','pop:armore'],['Dashboard','go:an']],
  arm:[['Create Campaign','go:s1b'],['Change Artist Manager','ov:as2'],['@[data-k=more]','pop:armore'],['Dashboard','go:an']],
  armore:[['Edit Artist Profile','ov:ad1',{up:50}],['Delete Artist','ov:del',{up:50}]],del:[['Cancel','close'],['Delete','fn:deleted']],
  as2:[['Assign Artist Manager','go:arm'],['Cancel','close']],
  arts:[['Add new artist','ov:ad1'],['See Profile','go:ard'],['Create Campaign','go:s1b'],['Dashboard','go:an'],['@[data-k=more]','fn:artistMenu']],
  ard:[['Create New Campaign','go:s1b'],['See All Campaigns','go:camp'],['Change Artist Manager','ov:as2'],['Profile','go:pr1'],[CAMP,'go:cd',{up:150,row:1}]],
  mg0:[['Create Artist Manager','ov:mc1']],mc1:[['Create Manager','ov:mok'],['Cancel','close']],
  mok:[['Assign to an Artist','ov:mt2'],['Skip','go:mgl'],['@[data-k=x]','go:mgl']],mt2:[['Assign Artist','go:mgl'],['Cancel','close']],
  mgl:[['Create New Manager','ov:mc1'],...['Rayna Franci','Jordyn Baptista','Justin Philips','Rayna Saris','Terry Curtis'].map(t=>[t,'go:mgp',{up:40}]),['See Profile','go:mgp'],['Edit Artist Manager','ov:mc1'],['Assign to an Artist','ov:mt2'],['@[data-k=more]','fn:mgrMenu']],
  mgp:[['See Artist','go:ard'],['Sign New Artist','ov:mt2'],['Artist Manager','go:mgl',{n:0}]],
  // wallet
  bal:[['Top Up','ov:tp2',{n:0}],['Filter','fn:balFilter'],['@[data-k=more]','fn:balMenu']],
  tp2:[['Continue','go:pay0'],['Cancel','close']],pay0:[['@[data-pm]','fn:payPick'],['@.pb','fn:paid'],['@.pc','go:bal']],
  balmore:[['Withdraw','ov:wd1',{up:30}]],balrow:[['Download Invoice','close:Invoice downloaded',{up:24}],['Upload Transfer Receipt','close:Receipt uploaded',{up:24}]],balfil2:[['Reset Filter','fn:balReset']],
  wd1:[['Continue','ov:wd2'],['Cancel','close']],wd2:[['Withdraw','go:bal2'],['Cancel','close']],
  // profile, settings, help
  pr1:[['See Artist','go:ard'],['See All Artist','go:arts'],['Top Up','ov:tp2']],pr2:[['See All Campaigns','go:camp'],['Top Up','ov:tp2'],[CAMP,'go:cd',{up:150,row:1}]],pr3:[['See All Payment History','go:bal'],['Top Up','ov:tp2',{n:0}],['@[data-k=more]','fn:balMenu']],
  set:[['Edit','go:setE']],setE:[['Save','fn:saved'],['Cancel','go:set'],['Link Account','fn:linkAcc']],setN:[],setL:[['Change','fn:language']],
  calc:[['Create a Campaign','go:s1b'],['Clear','fn:calcClear']],
  help:[['Frequently Asked Questions','pop:faq',{up:40}],['Messages','fn:chat',{up:40}],['Tutorial','fn:tutorial',{up:40}]],
  faq:[[/\?$/,'pop:faqd',{up:40}],['@[data-k=back]','pop:help']],faqd:[['@[data-k=back]','pop:faq']],msg0:[['@[data-k=back]','pop:help']],msg1:[['@[data-k=back]','pop:help']],
  noti:[[/^You are assigned/,'go:arts',{up:50}],[/^Your campaign is live/,'go:cd',{up:50}],[/^Your “/,'go:cd',{up:50}],[/^Top Up/,'go:bal',{up:40}]],
};
for(const s of ['anyt','anme','antt','anlt'])R[s]=[['Create New Campaign','go:s1b'],['Awareness','fn:metric'],['Download Report','note:Report downloaded']];
for(const s of ['cdyt','cdme','cdtt','cdlt'])R[s]=[['Edit Campaign','go:rvyt'],['Download Report','note:Report downloaded'],['Nadira','go:ard'],['Campaign List','go:camp'],['Awareness','fn:metric',{n:-1}]];
R.cdin=[...R.inf.filter(r=>!/Drafting|Dashboard/.test(r[0])),['Campaign List','go:camp']];
R.bal2=R.bal;
for(const s of ['rvyt','rvme','rvtt','rvlt','rvbr'])R[s]=[...(s==='rvbr'?[]:s==='rvtt'||s==='rvlt'?[['Edit','go:yt1']]:[['Edit','go:s1b',{n:0}],['Edit','go:s2b',{n:1}],['Edit','go:s2b',{n:2}],['Edit','go:yt1',{n:3}]]),['Launch','ov:done'],['Back','go:s4c'],...[['Youtube','rvyt'],['Meta','rvme'],['TikTok','rvtt'],['Linktree','rvlt'],['Influencer Brief','rvbr']].map(([t,d])=>[t,'tab:'+d,{tabs:1}])];
const TABS={an:[['Overall','an'],['Youtube','anyt'],['Meta','anme'],['TikTok','antt'],['LinkTree','anlt'],['Influencer','anin']],cd:[['Overall','cd'],['Youtube','cdyt'],['Meta','cdme'],['TikTok','cdtt'],['LinkTree','cdlt'],['Influencer','cdin']],
  pr:[['Artist','pr1'],['Campaigns','pr2'],['Payment History','pr3']],set:[['Profile','set'],['Notifications','setN'],['Language','setL']]};
for(const s in R){const g=/^an/.test(s)?'an':/^cd/.test(s)?'cd':/^pr\d/.test(s)?'pr':/^set/.test(s)?'set':'';if(g)R[s]=[...TABS[g].map(([t,d])=>[t,'tab:'+d,{tabs:1}]),...R[s]]}
for(const s of ['yt1','me2','me3','mx1','mx2','tt2','tt3','tx1','tx2','lt1','br1'])R[s]=[...['Youtube','Meta','TikTok','Linktree','Influencer Brief'].map(t=>[t,'fn:adTab',{tabs:1}]),['Next','go:s4c'],['Back','go:s2b'],...R[s]];
for(const s in R)if(/^(s\d|yt|me\d|mx|tt|tx|lt|br\d|rv..)/.test(s))R[s].push(['Dashboard','go:an'],['Artist list','go:arts']);
const FLOWS=[['Create a campaign','Five steps, from song to launch','s1b'],['Review influencer content','Approve a draft or ask for a revision','inf'],['Read campaign performance','Overall and per platform analytics','an']];
const MORE=[['Landing page','land'],['Sign up','su1'],['Log in','li1'],['Campaign list','camp'],['Artists','arts'],['Artist managers','mg0'],['Wallet','bal'],['Calculator','calc'],['Label profile','pr1'],['Settings','set']];
