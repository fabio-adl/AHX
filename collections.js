// Use stable slugs for links. A preview contains a short reading and source notes.
// Sources are referenced by their keys in records.js, never by local filenames.
const collections = {
  horn: {
    title:'The Diaries of Siegfried Horn', headline:['The Diaries of','Siegfried Horn'],
    cover:'writing', dates:'1926–1993', kind:'Diaries', pilot:true,
    intro:'Follow an Adventist archaeologist from Java to the excavations at Heshbon through his diaries, photographs and the church press.',
    question:'What did Horn write on the eve of a vote?',
    paragraphs:[
      'Siegfried Horn was a missionary, a teacher and an archaeologist. His papers also introduce a man who counted his letters, doubted his administrative gifts and sometimes turned back halfway through a walk.',
      'Start on a Sunday night in January 1973. Colleagues had asked him to lead the Seventh-day Adventist Theological Seminary at Andrews University. His private response and the public announcements tell different parts of the story.'
    ],
    refs:hornRecords, reads:Object.keys(stories), related:['byington','1919','photographs']
  },
  byington: {
    title:'John Byington Diaries', headline:['John Byington','Diaries'], cover:'byPortrait',
    dates:'1857–1886', kind:'Diaries',
    intro:'Look for a church president in the diaries of four members of one family.',
    question:'Whose diary covers the missing years?',
    paragraphs:[
      'In May 1863, John Byington became the first president of the General Conference, the new coordinating body of the Seventh-day Adventist Church. He spent much of his two years in office on the road, preaching, organizing congregations and visiting families.',
      'Now open the register of the Byington-Amadon Diaries. The list of John’s 21 volumes jumps from 1861 to 1868. If we want to know how his presidency affected life at home, where else might we look?',
      'In Box 2, the archivist lists scattered entries for 1863, 1864 and 1865 by his wife, Catharine Newton Byington. Their daughter Martha and her husband George also kept diaries. The next question belongs to Catharine. Which events did she think worth recording?'
    ],
    prompt:'Compare envelopes 2 and 3 with envelope 22. What does the inventory establish, and what would you still need to read?',
    refs:['byPortrait','register','byBio'],related:['women','horn']
  },
  '1919': {
    title:'The 1919 Bible Conference', headline:['The 1919','Bible Conference'], cover:'council',
    dates:'1919–1979', kind:'Conferences',
    intro:'Trace a conversation about historical authority from a room in Takoma Park to a box of transcripts found decades later.',
    question:'Why did a conversation from 1919 make news in 1979?',
    paragraphs:[
      'In July 1919, church leaders met in Takoma Park to study prophecy and theology. A council of Bible and history teachers overlapped with the conference and continued after it closed on July 19.',
      'On July 30 and August 1, teachers questioned church president A. G. Daniells about using the writings of Ellen G. White, a founder of the church. Could they rely on her books to settle disputed points of history? The transcripts preserve a discussion that a formal group photograph cannot convey.',
      'In December 1974, archivist Frank Yost located a box of records after Donald Mansell asked him to look out for the transcripts. Spectrum printed excerpts in May 1979. The dates establish a long gap in circulation. They leave open questions about who could consult the material and why it took so long to reach a wider audience.'
    ],
    prompt:'Read Horn’s 1970 comment on historical authority. It predates the publication of the transcripts. Similar concerns alone do not establish that he knew about the conversation.',
    refs:['council','record1919','forum','study','dallas','consult'],related:['horn','1888']
  },
  women: {
    title:'Women in Adventist History', headline:['Women in','Adventist History'],cover:'nanibala',
    dates:'1896–1958',kind:'Biographies',
    intro:'Follow Nanibala Biswas from a classroom in Calcutta to a health practice in Massachusetts.',
    question:'Who gets to tell Nanibala’s story?',
    paragraphs:[
      'In 1896, Georgia Burrus visited the home of a girl named Nanibala Biswas in Calcutta, now Kolkata. Nanibala asked her to come back with more songs and Bible stories. Later, Nanibala adopted the surname Burrus.',
      'In accounts of Georgia’s missionary career, a reader can easily stop there. Nanibala’s own biography follows her to nursing studies in India and the United States, further training in Boston and a health practice in Attleboro, Massachusetts. She helped other young people attend college.',
      'Much of what we know comes through people writing about her. A photograph shows her as a girl. The question of how she would have described her own vocation remains.'
    ],
    prompt:'Open the two biographies and follow the footnotes. Which authors appear in both accounts?',
    refs:['nanibala','nurse','mission','burrus','wives','hinsdale'],related:['missions','byington']
  },
  '1888': {
    title:'The 1888 General Conference', headline:['The 1888','General Conference'],cover:'bulletin',
    dates:'1888',kind:'Conferences',
    intro:'Read the Minneapolis meeting through its printed reports and the memories of those who took part.',
    question:'What could a daily bulletin leave out?',
    paragraphs:[
      'In October 1888, ministers gathered for a week of study in Minneapolis. A General Conference session followed from October 17 to November 4. The two gatherings are often remembered together.',
      'A. T. Jones and E. J. Waggoner pressed for a greater emphasis on Christ. Arguments about the role of biblical law and what it meant to be right with God took place alongside disputes over how church leaders treated one another.',
      'The printed bulletin gives a reader dates and proceedings. Later accounts give the meeting a place in much larger arguments. Historian Michael Campbell traces the competing claims that grew around it.'
    ],
    prompt:'Look at the dates on the printed pages. Which gathering was in session when the bulletin appeared?',
    refs:['bulletin','record1888'],related:['1919','byington']
  },
  missions: {
    title:'Adventist Missionaries', headline:['Adventist','Missionaries'],cover:'burrus',
    dates:'1895–1947',kind:'Missions',
    intro:'Follow teachers and families across borders, from learning Bengali in Calcutta to sending books across wartime Java.',
    question:'Who taught the teacher?',
    paragraphs:[
      'Georgia Burrus arrived alone in Calcutta on January 23, 1895. The mission board covered her fare. She expected to meet other expenses by teaching or selling literature. Before she could teach in Bengali, she needed a teacher herself.',
      'A local tutor helped her study the language. Georgia and Martha May Taylor organized a school, and Kheroda Bose joined the teaching staff. In the published account, the tutor appears by occupation alone.',
      'Decades later, another account of mission life turns on the practical work of a woman in Java. Jeanne Horn packed the books that allowed her husband to study during his internment.'
    ],
    prompt:'Compare the people named in the two accounts. What kinds of work earn someone a place in a published biography?',
    refs:['burrus','mission','nurse','java','bio','sent','canoe','message','news','wives'],related:['women','horn']
  },
  photographs: {
    title:'Adventism Through Photographs', headline:['Adventism Through','Photographs'],cover:'visit',
    dates:'1968',kind:'Photography',
    intro:'Examine one field season in Jordan through four photographs of work at the excavation.',
    question:'Where does an excavation begin?',
    paragraphs:[
      'An early photograph at Tell Hesban shows people clearing the ground. Compare it with the carefully arranged encounter between Horn and Jordan’s Crown Prince Hassan. The same expedition generated two very different kinds of pictures.',
      'At another table, researchers examine pottery. At his desk, Horn bends over a page. The angle of the camera lets us see him writing but does not let us read the page.',
      'Open each picture to inspect it without the display crop. Check the caption after you have described what you see. Which names, dates and places could you supply from the image alone?'
    ],
    prompt:'Compare the view from the first morning with the royal visit. Whose work is easiest to overlook?',
    refs:['field','pottery','writing','visit','report','tents','temple','amarna','greek','planning'],related:['horn','1919']
  },
  voices: {
    title:'Voices of Adventism', headline:['Voices of','Adventism'],cover:'radio',
    dates:'1929–1970',kind:'Broadcasting',
    intro:'Explore the people behind a radio broadcast and the letters that came back from listeners.',
    question:'What happened after the microphone went off?',
    paragraphs:[
      'H. M. S. Richards began broadcasting in California in 1929. When the work of answering listeners grew, stenographer Betty Canon offered one day a week. It soon became a full-time job.',
      'In 1942 the Voice of Prophecy began national broadcasts and launched a Bible correspondence school. A teacher could now reach a household over the radio, and a listener could write back with questions.',
      'A 1956 notice names the date of a new network broadcast. A photograph of the Glendale headquarters shows the building behind the sound. This selection documents the history of radio through print and photography. It contains no audio recordings.'
    ],
    prompt:'Which evidence would help you reconstruct a listener’s experience of the program?',
    refs:['radio','air','nbc'],related:['photographs','horn']
  }
};
const order = ['horn','byington','1919','women','1888','missions','photographs','voices'];
const highlights = ['horn','1919','women','photographs'];

Object.assign(people,{
  john:['John Byington','Minister and president','Byington traveled through Michigan and Indiana as the first president of the General Conference.','byBio'],
  catharine:['Catharine Newton Byington','Diarist','Her scattered diary entries span the years of her husband’s presidency. The family papers place her work alongside three other diarists.','register'],
  nanibala:['Nanibala Biswas Burrus','Health practitioner','Born in Calcutta, Nanibala studied nursing in India and the United States. She established a health practice in Massachusetts.','nurse'],
  georgia:['Georgia Burrus Burgess','Teacher','Georgia studied Bengali before helping to organize an Adventist school in Calcutta.','mission'],
  hackett:['Willis J. Hackett','Board chair','The Andrews University directory identifies Hackett as Executive Board chair. He also signed the February announcement of Horn’s appointment.','review'],
  daniells:['Arthur G. Daniells','Church president','In 1919, teachers questioned Daniells about the historical use of Ellen White’s writings.','record1919'],
  white:['Ellen G. White','Writer and church founder','White participated in the 1888 discussions. In later decades, teachers debated how to use her writings in the classroom.','record1888'],
  richards:['H. M. S. Richards','Radio evangelist','Richards brought his preaching to California radio audiences in 1929.','air'],
  canon:['Betty Canon','Stenographer','Canon helped the broadcast staff answer listeners. A volunteer commitment became full-time employment.','air']
});

// A record can be part of several collections or trails.
const trails = {
  authority:['Faith and historical authority','How do teachers decide which sources to trust?',['bulletin','record1919','forum','study','response','pierson','rocks','dallas','consult']],
  education:['Higher education','What makes room for scholarship inside a church?',['freedom','auss','dean','bio','campus','faculty','proposal','session','nightshift']],
  work:['Work behind the scenes','Which people made someone else’s work possible?',['register','mission','java','air','letters','wives','hinsdale','news']],
  evidence:['Archaeology and the Bible','How do researchers date a place or an event?',['pottery','choice','report','future','origins','plan','methods','papyri','arks','finding','headline','exodus','results']],
  leadership:['Church leadership','Who speaks for an institution?',['byBio','record1888','directory','review','dean']],
  media:['Print and broadcasting','How did a local story reach a wider public?',['bulletin','radio','nbc','lake','voice','hornRegister','news','paper','samaria','footsteps','memories']]
};
const places = {
  michigan:['Battle Creek','Michigan, United States',['byBio','register','nurse']],
  minneapolis:['Minneapolis','Minnesota, United States',['bulletin','record1888']],
  kolkata:['Kolkata (Calcutta)','West Bengal, India',['mission','burrus','nurse','nanibala']],
  takoma:['Takoma Park','Washington, D.C. area, United States',['council','record1919']],
  java:['Jakarta (Batavia)','Java, Indonesia',['java','bio','voice','train','detention','news','wives']],
  dehradun:['Dehra Dun','Uttarakhand, India',['marked','tarrnews','news','lesson','paper','reckoning','photo']],
  chicago:['Chicago and Hinsdale','Illinois, United States',['masters','hinsdale','nightshift','doctorate','ostraca']],
  montemorelos:['Montemorelos','Nuevo León, Mexico',['mexico','proposal','session']],
  elephantine:['Elephantine','Aswan, Egypt',['ostraca','sherds','papyri']],
  shechem:['Shechem','Tell Balata, near Nablus',['plan','centuries','tents','methods','temple','strata','sector','figure','metal']],
  glendale:['Glendale','California, United States',['radio','air','nbc']],
  andrews:['Berrien Springs','Michigan, United States',['directory','dean','review','lake','forum','handover','successor','doctoral','gift']],
  hesban:['Tell Hesban (Heshbon)','Jordan',['writing','visit','field','pottery','choice','future','signs','greek','stone','railway']],
  islands:['Galápagos Islands','Ecuador',['journal']]
};
const timeline = [
  ['1863','A family record with a gap','John Byington became the first General Conference president. Catharine’s diary holdings include scattered entries from that year.','register','byington'],
  ['1888','Debate in Minneapolis','A week of ministerial study preceded a session that opened on October 17.','bulletin','1888'],
  ['1895','An arrival in Calcutta','Georgia Burrus began learning Bengali with a local tutor.','burrus','missions'],
  ['1896','Another visit requested','Nanibala Biswas asked Georgia to return with songs and stories.','nanibala','women'],
  ['1919','A council keeps meeting','The teachers continued to meet after the main Bible Conference had closed.','council','1919'],
  ['1929','On the California airwaves','H. M. S. Richards began broadcasting while continuing to preach at tent meetings.','air','voices'],
  ['1942','Listeners write back','The Voice of Prophecy launched a Bible correspondence school as its reach expanded nationally.','radio','voices'],
  ['1974','A box of transcripts','Frank Yost located conference transcripts in December. Donald Mansell recognized their significance.','record1919','1919'],
  ['1979','From archive to print','Spectrum published excerpts of the teachers’ conversations six decades after the meetings.','record1919','1919'],
  ...hornTimeline.map(([y,title,life,context,source,story,image])=>[y,title,life,source,'horn',context,story,image])
].sort((a,b)=>Number(a[0])-Number(b[0]));
