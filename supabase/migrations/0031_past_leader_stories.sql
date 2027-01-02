-- 0031: stories of the past leaders, and a North America Pioneers group.
--
-- !!! Apply ONLY with the site owner's say-so, and AFTER deploying the code
-- !!! that ships with it: the old past leaders page prints the whole bio on
-- !!! each card, and next.config.ts used to redirect several of these profiles.
--
-- Bios are plain text; a blank line starts a new paragraph, and a last
-- paragraph that begins "Sources:" is shown as a small credit line
-- (lib/leaderStory.ts). A bio someone has already written, on any
-- of that person's rows, is never replaced. Safe to run twice.
--
-- Leaders not listed here have no story yet.
--
-- To undo: set bio = null only where the bio still equals the text below (a
-- later correction is someone's work), delete the past_pioneer rows, then
-- restore the old check, 'Pastor Josiah S. B. Odusona' (past_president),
-- 'Pastor S. Bartholomew Odusona' (past_superintendent) and
-- 'Pastor David Osmond Odubanjo'.

begin;

alter table cacna.leaders
  drop constraint leaders_category_check,
  add constraint leaders_category_check check (category in (
    'cacna_regional', 'global_hq', 'zonal_superintendent', 'past_president',
    'past_superintendent', 'past_evangelist', 'past_secretary', 'past_treasurer',
    'past_pioneer', 'bible_institute', 'dcc_superintendent'));

-- Names. Odusona held both offices under two different names here; the church's
-- own list prints J. S. B. Odusona. Sources give Odubanjo's middle name both as
-- Osmond and as Ogunleye, so the initial is used.
update cacna.leaders set full_name = 'Pastor J. S. B. Odusona' where person_key = 'josiah-odusona';
update cacna.leaders set full_name = 'Pastor David O. Odubanjo' where full_name = 'Pastor David Osmond Odubanjo';

-- The stories. A leader who held several offices keeps the story on one row;
-- person_key links the others to it.
create temporary table leader_story (category text, full_name text, bio text) on commit drop;
insert into leader_story (category, full_name, bio) values
('past_president', 'Pastor Isaac Babalola Akinyele', 'Isaac Babalola Akinyele was offered a war staff, and he said no. It was 1953, and he was about to become Balogun of Ibadan, one of the city’s highest titles. The staff came with sacrifices. He was a pastor, and he would not take it. In the end the town let him have a silver staff made instead.

He had started out as a clerk in Ibadan’s local government and rose to be its treasurer. He was an active Anglican who sat in the church’s synod. Then, in the mid-1920s, he came to the teaching of Faith Tabernacle. Soon he was preaching to the farmers on his own land. When Apostle Joseph Ayo Babalola passed through Ibadan on his way to Ilesa, Akinyele took him in as his guest. The church still tells how Babalola prayed through the night in that house, just before the great revival began.

Akinyele became the first President of Christ Apostolic Church. In 1955 he also became Olubadan, the ruler of Ibadan, on the condition that there would be no sacrifices. Some chiefs had opposed him. Many people wondered why a king would still go out to preach in the open air. He kept going.

He was knighted by Queen Elizabeth, and he held to the church’s teaching until he died in 1964. CAC still holds a yearly gathering in his honor.

Sources: Dictionary of African Christian Biography; Olufunke Adeboye, “The Born-Again Oba”; Christ Apostolic Church headquarters; CAC World News.'),

('past_president', 'Pastor J. S. B. Odusona', 'On the last day of his life in July 1959, Apostle Joseph Ayo Babalola had one more request. He was at Ede, and Pastor Odusona was about to leave. A young man in Ibadan wanted to marry but had nobody to support him. Babalola had promised to help with the wedding, and he asked Odusona to see to it soon. Later that day the Apostle died.

That trust had grown over many years. Odusona was one of the three pastors who conducted Babalola’s own wedding at Efon-Alaaye in 1935. When the church proposed its first officers in December 1941, he was named deputy to Pastor I. B. Akinyele.

He was also a trainer of ministers. In 1937 a schoolteacher named David Babajide came to him in Ibadan, and Odusona taught him to wait and listen for God before acting. Babajide went on to serve as General Evangelist for 32 years.

Odusona became the second General Superintendent in 1959, the year the church lost both Babalola and Pastor Odubanjo. In 1964 he followed Oba Akinyele as the second President and served for two years. In January 1968 he prayed over another young minister he had trained and sent him out to serve. Today the CAC region that covers five states in eastern Nigeria is called Odusona Region.

Sources: CAC World News; CAC Surrey Docks, “History of CAC”; Christ Apostolic Church headquarters.'),

('past_president', 'Pastor Elijah Titus Latunde', 'Elijah Titus Latunde wanted more schooling, and he was good at it. Then one day he sat down in an examination hall and the words on the page would not come clear. His eyesight had failed him without warning. His studies were over.

He sold shirts and ties in Ibadan while his family looked for help. Doctors in Lagos gave him no hope. Then he heard about Faith Tabernacle, a praying church that met in Isaac Akinyele’s house. The story handed down is that he fasted, prayed, washed his eyes in blessed water, and could see again.

He gave the rest of his life to God’s work. He became a pastor in 1935 and served in Ile-Ife, his hometown. When the church there needed land, the Ooni gave it a forest that most people were afraid to enter. In January 1937 Latunde led the young people in. He had Psalm 24 read, took his cutlass and began to cut. They joined him. The church’s Ile-Ife headquarters stands on that ground.

He opened schools, helped lead cooperative societies, and prayed from three to six every morning. While he was the third President, the church began its printing press, its Youth Fellowship and its Ministers’ Wives Fellowship.

He died in May 1983, aged 78. Our own region is known in CAC as Latunde Region.

Sources: Dictionary of African Christian Biography; Christ Apostolic Church headquarters; CAC World News.'),

('past_president', 'Pastor Joseph Bolade Orogun', 'Pastor Joseph Bolade Orogun’s years of service reached back to the beginning. Church histories name him among the men who stood with Apostle Joseph Ayo Babalola at the great revival in Ilesa in 1930.

When the church was incorporated in 1943, he became its first General Treasurer, and he held that office until 1964. He moved up through the work step by step. In 1968 he preached at the very first Harvest Thanksgiving of the Agbokojo church in Ibadan. By 1972 he was Assistant General Superintendent, and later he became General Superintendent. In 1983 he followed Pastor Latunde as the fourth President. He was also the first patron of the committee that looks after Sunday School and Christian teaching. He retired in 1991, when the church asked its older officers to step down.

One story shows how his work carried on. Early in his ministry, E. S. Famuyide came to Orogun, who taught him and consecrated him for service. Many years later the church formed a new region in Osun State and named it after Orogun. The man chosen as its first leader was Pastor Famuyide. He told the congregation how surprised he was, and that he saw God’s hand in it. The region was inaugurated in August 2022, and two of Orogun’s children were there to see it.

Sources: Christ Apostolic Church headquarters; CAC World News.'),

('past_president', 'Pastor John Dada Obafemi', 'John Dada Obafemi was a soldier before he was a pastor. He fought in the Second World War. Then he left the army and joined Apostle Joseph Ayo Babalola in the work of the gospel.

He came from Isare-Opin in Kwara State. In June 1993, at a difficult time for the church, he was appointed the fifth President of Christ Apostolic Church. He did what he could to hold the church together, and he retired in 1997.

Then he lived on for many more years. In May 2023 he marked his 110th birthday in Lagos with a small celebration, and through his son he wished Nigeria well. He was the oldest ordained pastor in CAC.

He died in November 2024, aged 111. His last wish was simple. He wanted to be buried in his hometown, where his wife had been laid to rest. In January 2025 the church’s leaders gathered at Isare-Opin, and he was buried there.

Sources: Leadership newspaper; The Guardian Nigeria; CAC World News.'),

('past_president', 'Pastor Elijah H. L. Olusheye', 'As a young man, Elijah Olusheye worked beside Apostle Joseph Ayo Babalola. He began training under him in 1956 and became his private secretary. After the Apostle died in 1959, Olusheye went out as a field evangelist. He was ordained in 1964.

In 1971 he travelled to Canada to study. He earned a degree in Winnipeg and had started on a master’s when he felt God telling him to go home. He went. Until then, each church had run its own Bible classes, or none at all. With Pastor S. O. Akinsulure, he brought them together into one Sunday School for the whole church. Its lessons are now published in five languages.

He became General Superintendent in 1993 and President in 1997. While he was President, the church gained the license for Joseph Ayo Babalola University.

In 2007 he came to preach at CAC Bethel Toronto. The pastor wanted him to know beforehand that the congregation was small, about a hundred people with the children. Olusheye answered with the story of a missionary to China who won one convert in 31 years, and that one convert went on to draw crowds. The pastor says he has never thought of his church as small since.

Olusheye retired at the end of 2011 and died in August 2017, aged 81.

Sources: CAC World News; Christ Apostolic Church headquarters.'),

('past_president', 'Pastor Abraham O. Akinosun', 'Abraham Akinosun was a plumber before he was a pastor. He learned the trade in Ibadan in the 1960s, passed his trade tests and worked for several companies, Julius Berger among them. Then, in 1972, he was called to the ministry.

He went to the CAC Bible Training College and began as a catechist. In 1978 he left for Europe, where he studied in West Germany, Sweden and Belgium and earned a degree in Biblical Studies. He was ordained in 1981. After that he taught at the church’s seminary in Ile-Ife and pastored a congregation on the Polytechnic campus in Ibadan.

In 2000 he was sent to lead the church’s work in Osogbo. For eight years he was also chairman of the Christian Association of Nigeria in Osun State. Along the way he wrote twelve books, including one to help preachers.

He became the ninth General Superintendent, and on the last day of 2011 he was appointed the seventh President. In 2016, at a church anniversary in Akure, he said he was working and praying for CAC to be one again. He retired at 75, the age the church sets.

Pastor Akinosun died on March 22, 2026, aged 81. At his burial service, church leaders remembered a man who built peace and cared for ministers and members.

Sources: CAC World News; Nigerian Tribune; The Guardian Nigeria.'),

('past_superintendent', 'Pastor David O. Odubanjo', 'A magazine lying on a friend’s floor changed David Odubanjo’s life. It was July 1917. He was a clerk with the colonial police, about to move from Lagos to Warri, and he had called on a friend to say goodbye. An article about prayer caught his eye, and he asked if he could keep the magazine.

It came from Faith Tabernacle, a church in America. Odubanjo wrote to its pastor, and more literature came back. He promised God that, if he was blessed, he would carry this teaching home. In 1918 he gave up his job and returned to Ijebu-Ode to preach.

There he met a small prayer group, later known as the Precious Stone or Diamond Society. He had been a schoolteacher and knew his Bible well, and the members soon asked him to lead them. He handled their letters overseas and helped the work spread to Lagos, Ibadan, Ilesa and beyond.

When revival broke out in 1930 under Joseph Ayo Babalola, Odubanjo stood behind the younger man. When believers faced persecution, he sought help from the Apostolic Church in Britain.

He became the first General Superintendent of Christ Apostolic Church and the first principal of its Bible Training College. He was known as a careful teacher, a good organizer and a man who came to church on time. He died in 1959, the same year as Babalola.

Sources: Dictionary of African Christian Biography; CAC Surrey Docks, “History of CAC”.'),

('past_superintendent', 'Pastor J. A. Medaiyese', 'Pastor Medaiyese helped the church remember its own story. He was among Joseph Ayo Babalola’s early followers. He was still an elder when he visited the young prophet at Odo-Owa, a few days after Babalola was baptized. Later he wrote a book in Yoruba about how God raised Babalola up to preach, and historians have drawn on it.

He was there at the end too. On the day Babalola died in July 1959, Medaiyese preached the morning sermon. Later that day he was preaching again when a message called him away. Church accounts say he and others prayed around the bed for two hours. At about seven o’clock he told them that the Apostle was gone.

Medaiyese also carried the gospel to eastern Nigeria, where he helped with the work around the large open-field meetings of 1957. He became the third General Superintendent in 1964 and served until 1975.

A family story shows another side of him. In 1960 he visited his brother, found a nephew living there, and took him home to Akure. When the young man asked to go to school, Medaiyese sent him to a primary school with a note for the principal. The nephew later recalled being older than most of his teachers. He became a pastor and led the church’s work in Europe.

Sources: Dictionary of African Christian Biography; CAC World News; CAC Surrey Docks, “History of CAC”.'),

('past_superintendent', 'Pastor Paul Olorunfemi Bandele', 'Paul Bandele once sold his only motorcycle to help build a church. He was a young pastor at Irun-Akoko, and the members needed a new building. Every Saturday he led them out with hammers to gather stone, from early morning until evening. He saw the work through to the end.

As a boy at Ile-Ife he had loved football and dreamed of becoming an engineer or architect. He gave his life to Christ at a village revival in 1949 and later trained for ministry. In 1958 Apostle Babalola himself posted him to Kabba.

In the early 1970s he went to Bible school in England. His duty there was to feed the farm animals and clean their sheds, and the school gave him an award for his cheerful spirit. In the holidays he took hard work in a hospital to support his family at home.

In 1974 he was posted to Mushin in Lagos, where the church grew to about 3,000 people. Then he was asked to leave it and teach 24 students. He went. Two of the men he taught to preach later became President of the church.

He served as the eighth General Superintendent from 2007 to 2010 and died in February 2020. He told young ministers that God had called him to follow, and had never promised him a title.

Sources: The Bandele family’s tribute page; CAC World News.'),

('past_superintendent', 'Pastor M. O. Agbaje', 'Pastor Michael Agbaje did not go looking for high office. It came to him.

The late Pastor Abraham Akinosun, who was President of the church at the time, told the story at Agbaje’s service of songs. A committee had invited ministers to apply for the office or to recommend someone else. Agbaje did not write in. In April 2012, at a council meeting in Ikeji-Arakeji, he was chosen all the same. Akinosun remembered how quietly and seriously he took the news. He had never expected it, and Akinosun saw God’s will in it.

Agbaje served as the tenth General Superintendent until 2014. Akinosun spoke of his patience and said he did not lose his temper. He also saw in him spiritual gifts like those of the church’s early fathers. He urged those present to learn from Agbaje and not to chase position.

Agbaje died on March 27, 2019. He was laid to rest that June in his hometown of Iyara in Kogi State.

Sources: CAC World News.'),

('past_evangelist', 'Prophet Joseph Ayo Babalola', 'Joseph Ayo Babalola was driving a steam roller on the Ilesa road in 1928 when the engine stopped. He could see nothing wrong with it. Then, as the church tells it, a voice called him three times and told him to go and preach. The head of his unit tried to talk him out of leaving. He resigned anyway.

He was a young man from Odo-Owa, in today’s Kwara State. He had reached Standard Five at school and tried motor repair before he joined the roads department. In Lagos he was baptized in the lagoon and became a member of the Faith Tabernacle. When people gathered around his preaching, he did not start a church of his own. He urged them to join the Faith Tabernacle too.

In July 1930 its leaders met at Ilesa to settle a dispute, and revival broke out at Oke-Oye. Church accounts tell of a dead child restored to life and many sick people healed. The crowds outgrew the hall and moved to an open field. Later, at Efon-Alaaye, he chose a forest that people feared and made it a place of prayer.

When Christ Apostolic Church was incorporated in 1943, he became its first General Evangelist. He also sponsored 47 young people in school or apprenticeships. He died at Ede on July 26, 1959, aged 55, and was buried at Efon-Alaaye.

Sources: Dictionary of African Christian Biography; Nigerian Tribune; Christ Apostolic Church headquarters.'),

('past_evangelist', 'Prophet David O. Babajide', 'David Babajide resisted his calling for about eight years. He was a schoolteacher from Oke-Imesi in Ekiti, a graduate of St Andrew’s College, Oyo, and he rose to be a headmaster. He sensed God calling him from 1929, but teaching held him.

In 1937, at Ikire-Ile, he gave in and resigned. He went to Pastor J. S. B. Odusona in Ibadan, who trained him to listen for God before acting. That same year he joined Joseph Ayo Babalola’s revival team and became his special assistant.

Music went with his preaching. He composed songs and played the accordion, and Babalola called him the Singing Bird of Jesus.

The teacher in him never left. With the blessing of Babalola and the church president, he founded a school at Ilesa to train prophets and evangelists. At first he was its only instructor. Three men who later became General Evangelist, Alokan, Abiara and Oladeji, are named among those it trained. He also began the Light of the World Society for young people.

When Babalola died in 1959, Babajide became General Evangelist. He served for 32 years and retired in 1991. He planted many churches and left them all to CAC, claiming none for himself.

Sources: CAC World News; Awojobi, IJIRES 7(5), 2020.'),

('past_evangelist', 'Evangelist Jacob O. Alokan', 'Jacob Alokan trained at the School of Prophets and Evangelists in Ilesa, founded by David Babajide. In 1993 he took up the office Babajide had held, and became the third General Evangelist of Christ Apostolic Church. He served until 2006.

The General Evangelist leads the church’s prophets and evangelists. One of the people he set apart for that work was Z. O. Olokesusi, a former soldier serving at Ilofa. Olokesusi later planted a church in Ibadan and is now a superintendent.

His own family has carried on in ministry too. In November 2023 his son, Pastor Benjamin Olukayode Alokan, was inducted as superintendent of the church’s Remo district council in Ogun State.

Sources: Christ Apostolic Church headquarters; CAC World News.'),

('past_secretary', 'Pastor J. A. Sanya', 'Pastor Sanya gave up a good post for his faith. He was a lecturer at St Andrew’s College, Oyo, when he came to know the Precious Stone Society, one of the early praying groups from which Christ Apostolic Church grew. He joined in 1921 and later led its members in the college.

Then members of the society were persecuted. Sanya had to resign as a lecturer, and he went back to Lagos to join the others.

In May 1943 the church was formally incorporated, and Sanya was appointed its first General Secretary. Before that, the president had passed office work to a secretary. Sanya was ordained a pastor in 1947 and held the office until he died in 1949.

Sources: Christ Apostolic Church headquarters.'),

('past_secretary', 'Pastor A. A. Hanson', 'Adolphus Hanson, from Ijaye in Abeokuta, went to Ibadan in 1925 to study farming. He had been admitted to the School of Agriculture at Moor Plantation. Pastor Odubanjo wrote ahead to tell the Faith Tabernacle leaders there that a member of his Lagos church was coming, and Hanson worshipped with them.

He was ordained in 1933, in the second group of pastors ordained in Nigeria by the Apostolic Church missionaries. He had charge of the assembly at Ekotedo, Ibadan. When the church divided over its teaching on divine healing, Hanson stood with Akinyele, Odubanjo and Babalola. It cost him the congregation he was leading.

In 1949 he became the second General Secretary of Christ Apostolic Church, and he held the office for 19 years. From 1963 he was also principal of the church’s pastoral training school at Yemetu, Ibadan. He died in 1968. His personal assistant, Nelson Udofia, took over the office after him.

Sources: Christ Apostolic Church headquarters.'),

('past_secretary', 'Pastor Gabriel O. E. Okafor', 'Gabriel Okafor served his church through music as well as in its offices. He was the first choirmaster at CAC Olugbode in Ibadan and secretary of the church’s former United Choir Association. In his working life he was a civil servant, with 13 years at the Ministry of Defence.

He came from Orumba North in Anambra State and was a graduate of the University of Nigeria, Nsukka. He was ordained a pastor in 1989. When he left government service, the church gave him a new post as its first Youth Officer. That job is now called Director of Youth Affairs.

He went on to become the fifth General Secretary and served until 1998. He was then posted to the field, where he led the Oke Isegun district council in Ondo until he retired in 2014.

Pastor Okafor died on December 22, 2023. His funeral was held the following March at the Babalola Miracle Camp in Ikeji-Arakeji. The Royal Shepherds, the church’s uniformed group, paid tribute to him as one of the leaders who set it up.

Sources: Christ Apostolic Church headquarters; CAC World News.'),

('past_secretary', 'Pastor T. O. Obademi', 'Timothy Obademi brought many years of office experience to the church. He came from Omuo-Ekiti, where he was born around 1938. He was educated in Nigeria and England, including at the University of London, and held a degree in theology. For many years he worked in administration at Obafemi Awolowo University in Ile-Ife.

After he retired from the university, he joined the church’s General Secretariat in Ibadan as chief personnel officer. When Pastor Okafor was posted to the field in 1998, Obademi was asked to act as General Secretary.

His time in the office was short. He died on June 24, 1999, before the appointment could be confirmed.

Sources: Christ Apostolic Church headquarters.');

update cacna.leaders l
   set bio = s.bio
  from leader_story s
 where l.category = s.category and l.full_name = s.full_name and l.bio is null
   and not exists (select 1 from cacna.leaders o where o.person_key = l.person_key and o.bio is not null);

-- Stop, and change nothing, if any story found no row to live on.
do $$
declare missing text;
begin
  select string_agg(s.full_name, ', ') into missing
    from leader_story s
   where not exists (select 1 from cacna.leaders l
                      where l.category = s.category and l.full_name = s.full_name);
  if missing is not null then
    raise exception 'No leaders row for: %', missing;
  end if;
end $$;

insert into cacna.leaders (full_name, title, category, bio, photo_url, sort_order, is_published)
select v.full_name, v.title, 'past_pioneer', v.bio, v.photo_url, v.sort_order, true
  from (values
('Pastor Abraham Adegoke Oyedeji', 'Planter of Christ Apostolic Church in the Americas', 'The late Abraham Oyedeji, known as Goke, came to the United States with his wife Rebecca in 1971. Among the things they brought were ten Christ Apostolic Church hymnbooks and the church constitution in English and Yoruba. He was a chief’s son from Gbongan, Nigeria.

The church he planted counts its beginning from 1976, when it met on Rockaway Avenue in Brooklyn with between seven and twelve members.

Many moves followed: Dean Street, then Manhattan, then back to Brooklyn in 1982. On September 6, 1986, after ten years of this work, Elder Oyedeji was ordained and became the pastor. That same day the President of the mission, Rev. J. B. Orogun, appointed three elders and two deaconesses. Rebecca was one of them.

In 1988 the church bought a property of its own on Clarendon Road. Around that time about 400 people came on an average Sunday. In 1995 it bought its home on Cortelyou Road.

He went on studying after his ordination and earned a Master of Divinity and a Doctor of Ministry at New York Theological Seminary. A scholarship there was named for him in 2010. The Goke Food Pantry, which opened at the church in 2013, also carries his name.

Sources: New York Theological Seminary; CAC First in the Americas; CACNA Golden Jubilee program.', '/images/leaders/oyedeji-2026.jpg', 1),

('Apostle Timothy Oluwole Obadare', 'Founder, World Soul-Winning Evangelistic Ministry (WOSEM)', 'Timothy Obadare knew his Bible so well that when people read it aloud to him, he would correct a verse they got wrong. He was blind. He was a pastor’s son from Ise-Ilesa in Nigeria. Smallpox took his sight when he was a child, and he could not finish primary school.

He began as an evangelist in The Apostolic Church in 1953. Four years later Apostle Joseph Ayo Babalola brought him into Christ Apostolic Church. He settled in Akure in 1965. There, in February 1970, he opened a monthly prayer meeting called Koseunti, a Yoruba name meaning that God never fails. The first meetings were held in a hut made of old iron sheets, until the crowds outgrew it. Many more people in southwestern Nigeria knew him by his voice on radio and television.

In 1974 he founded the ministry now called the World Soul-Winning Evangelistic Ministry, or WOSEM. The ministry recounts that a prophecy at a revival in July 1979 sent him to Nigerians living abroad. In the early 1980s he brought the work to New York. Washington, Houston, Chicago and other cities followed. In Houston, a five-day revival in 1984 left behind a new church that held its first service in an apartment.

Apostle Obadare died on March 21, 2013. At the 2026 jubilee, the President of CAC named him among the pioneers of the church in America.

Sources: Dictionary of African Christian Biography; CAC WOSEM Nashville and Houston; CACNA Golden Jubilee program.', '/images/leaders/obadare-2026.jpg', 2),

('Pastor J. O. Adeyanju', 'First Chairman, CAC Eastern District Coordinating Council (EDCC)', 'Pastor J. O. Adeyanju was the first Chairman of the Eastern District Coordinating Council of CAC in North America, known as the EDCC.

The region remembers his time in office for the number of new churches, for unity and for planned growth. He also led the way in starting the Good Women Association in the United States. That was before the work was divided into a Western and an Eastern District.

Three zones later came out of the council he first chaired: Manhattan, First in the Americas, and New England.

Pastor Adeyanju lived from 1931 to 2000. At the Golden Jubilee in 2026 he was named among the late leaders who prayed, gave and held together when the church in the Americas was young.

Sources: CACNA Golden Jubilee program.', null::text, 3)
  ) as v (full_name, title, bio, photo_url, sort_order)
 where not exists (select 1 from cacna.leaders l where l.full_name = v.full_name and l.category = 'past_pioneer');

commit;
