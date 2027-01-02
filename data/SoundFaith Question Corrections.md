# SoundFaith question-bank correction instructions

Source: `questions-review.txt` (consolidated snapshot). Edit original files in `data/questions/`, not the snapshot.

## Scope and status
- Parsed **764** questions: easy 444, medium 160, hard 160.
- This is an **actionable first-pass correction list**, not a certified verse-by-verse theological audit of every question.
- `EDIT` replacements are proposed; verify against your chosen Bible translation before publishing. `REVIEW_REFERENCE` and `REVIEW_TRANSLATION` are deliberately not automatic replacements.
- The same scripture reference can support distinct questions, so reference overlap alone is **not** proof of duplication.

## A. Direct corrections and editorial actions

### EDIT: `data/questions/medium/more.txt`
- Find exactly: `What did Gideon use to break the jars around his torches?`
- Original: `What did Gideon use to break the jars around his torches?|A trumpet|A sling|A sword|A shepherd's staff|judges 7:20`
- Replace with: `What did Gideon's men break as they blew their trumpets?|The jars|Their swords|The torches|Their shields|judges 7:20`
- Reason: The trumpet was not used to break the jars.

### REMOVE: `data/questions/hard/additional.txt`
- Find exactly: `What name did Micah give his son who became his priest?`
- Original: `What name did Micah give his son who became his priest?|Jonathan|Gershom|Abimelech|Elkanah|judges 18:30`
- Reason: Judges 17:5 does not name Micah's son; Jonathan in 18:30 is not identified as his son.

### EDIT: `data/questions/medium/additional.txt`
- Find exactly: `What did Josiah hear when the book of the law was read to him?`
- Original: `What did Josiah hear when the book of the law was read to him?|The words of the book|A song of David|A letter from Babylon|A prophecy from Isaiah|2_kings 22:10-13`
- Replace with: `How did King Josiah respond after hearing the Book of the Law?|He tore his clothes|He held a feast|He burned the book|He fled Jerusalem|2_kings 22:11`
- Reason: Original question is tautological.

### EDIT: `data/questions/hard/additional.txt`
- Find exactly: `What did Paul do with the handkerchiefs and aprons that had touched him?`
- Original: `What did Paul do with the handkerchiefs and aprons that had touched him?|They were carried to the sick, who were healed|He gave them to the elders in Ephesus|He burned them before the assembly|He used them to bind his wounds|acts 19:11-12`
- Replace with: `What happened when cloths that had touched Paul were brought to the sick?|Their illnesses left them|They were burned|They were stored in the temple|They were returned to Paul|acts 19:11-12`
- Reason: Original wrongly implies Paul carried the cloths.

### EDIT: `data/questions/hard/more.txt`
- Find exactly: `What did Paul ask Timothy to bring from Troas along with the books?`
- Original: `What did Paul ask Timothy to bring from Troas along with the books?|The parchments|His cloak|The scroll of Isaiah|A letter from Titus|2_timothy 4:13`
- Replace with: `According to 2 Timothy 4:13, what did Paul especially ask Timothy to bring besides the books?|The parchments|A sword|A lamp|A letter from Titus|2_timothy 4:13`
- Reason: Clarify books/parchments distinction.

### EDIT: `data/questions/easy/luke-john.txt`
- Find exactly: `Complete: "In my Father's house are many ___."`
- Original: `Complete: "In my Father's house are many ___."|homes|servants|treasures|songs|john 14:2`
- Replace with: `What does Jesus say there are many of in his Father's house?|Dwelling places|Altars|Courtyards|Gardens|john 14:2`
- Reason: Exact wording differs among Bible translations.

### REVIEW_TRANSLATION: `data/questions/easy/core.txt`
- Find exactly: `Complete the Lord's Prayer: "Our Father in heaven, may your name be ___."`
- Original: `Complete the Lord's Prayer: "Our Father in heaven, may your name be ___."|kept holy|praised forever|lifted high|known to all|matthew 6:9`
- Reason: Specify a single translation or replace exact-quote completion with meaning-based wording.

### REVIEW_TRANSLATION: `data/questions/easy/luke-john.txt`
- Find exactly: `When Jesus gave the bread at the Last Supper, he said, "Do this in ___ of me."`
- Original: `When Jesus gave the bread at the Last Supper, he said, "Do this in ___ of me."|memory|honor|praise|fear|luke 22:19`
- Reason: Memory/remembrance wording differs across translations.

### REVIEW_TRANSLATION: `data/questions/easy/genesis.txt`
- Find exactly: `What kind of wood was Noah told to use for the ship?`
- Original: `What kind of wood was Noah told to use for the ship?|Gopher wood|Cedar wood|Acacia wood|Cypress and olive|genesis 6:14`
- Reason: Gopher wood is translation-specific; consider moving to medium.

### MOVE_TO_MEDIUM: `data/questions/easy/additional.txt`
- Find exactly: `What name did Moses give his second son?`
- Original: `What name did Moses give his second son?|Eliezer|Gershom|Aaron|Jethro|exodus 18:4`
- Move the **unchanged original row** to `data/questions/medium/` (choose appropriate file).
- Reason: Obscure detail for Easy.

### MOVE_TO_MEDIUM: `data/questions/easy/core.txt`
- Find exactly: `Which angel traveled with the young man Tobias?`
- Original: `Which angel traveled with the young man Tobias?|Raphael|Gabriel|Michael|Uriel|tobit 5:4`
- Move the **unchanged original row** to `data/questions/medium/` (choose appropriate file).
- Reason: Specialized deuterocanonical detail.

### MOVE_TO_MEDIUM: `data/questions/easy/core.txt`
- Find exactly: `Which widow saved her people by defeating the general Holofernes?`
- Original: `Which widow saved her people by defeating the general Holofernes?|Judith|Deborah|Naomi|Jael|judith 13:6-8`
- Move the **unchanged original row** to `data/questions/medium/` (choose appropriate file).
- Reason: Specialized deuterocanonical detail.

### MOVE_TO_EASY: `data/questions/medium/core.txt`
- Find exactly: `For how many days did Jesus fast in the wilderness?`
- Original: `For how many days did Jesus fast in the wilderness?|Forty|Seven|Twenty-one|Three|matthew 4:2`
- Move the **unchanged original row** to `data/questions/easy/` (choose appropriate file).
- Reason: Common basic Gospel knowledge.

### REVIEW_REFERENCE: `data/questions/hard/more.txt`
- Find exactly: `What did Joshua set up at Gilgal as a memorial of crossing the Jordan?`
- Original: `What did Joshua set up at Gilgal as a memorial of crossing the Jordan?|Twelve stones taken from the river|An altar of uncut stone|A bronze serpent|A cedar pillar|joshua 4:8-9`
- Reason: Joshua 4:8-9 distinguishes stones in the Jordan from stones at Gilgal; check citation against Joshua 4:20.

### REVIEW_REFERENCE: `data/questions/medium/more.txt`
- Find exactly: `What did Isaiah tell Hezekiah to do when the Assyrian king threatened Jerusalem?`
- Original: `What did Isaiah tell Hezekiah to do when the Assyrian king threatened Jerusalem?|Pray about the threat|Send the temple treasures to Assyria|Leave Jerusalem for Egypt|Ask Babylon for soldiers|2_kings 19:1-4`
- Reason: 2 Kings 19:1-4 describes seeking Isaiah and prayer request; revise to cite precise passage for stated answer.

## B. High-confidence repeated facts: retain one, remove or replace the others

These pairs/groups test essentially the same answer. Prefer retaining the question at the most appropriate level; if deleting, delete only the specified exact row.

### Adam and Eve clothing (`genesis 3:21`)
- **KEEP / REVIEW** `data/questions/easy/genesis.txt`: `What did the LORD God make to clothe Adam and his wife?`
- **REMOVE OR REPLACE** `data/questions/easy/more.txt`: `What did God make from skins to clothe Adam and Eve?`

### Jacob stone pillow (`genesis 28:11`)
- **KEEP / REVIEW** `data/questions/easy/genesis.txt`: `What did Jacob put under his head when he lay down to sleep on his way to Haran?`
- **REMOVE OR REPLACE** `data/questions/easy/more.txt`: `What did Jacob use as a pillow when he slept at Bethel?`

### Joseph robe dipped in blood (`genesis 37:31`)
- **KEEP / REVIEW** `data/questions/easy/genesis.txt`: `In what did Joseph's brothers dip his tunic to deceive their father?`
- **REMOVE OR REPLACE** `data/questions/easy/more.txt`: `What did the brothers dip Joseph's special robe in before showing it to Jacob?`

### Mary naming Jesus (`luke 1:31`)
- **KEEP / REVIEW** `data/questions/easy/last.txt`: `What did the angel tell Mary to call her son?`
- **REMOVE OR REPLACE** `data/questions/easy/luke-john.txt`: `What name did the angel tell Mary to give her son?`

### Zechariah unable to speak (`luke 1:20`)
- **KEEP / REVIEW** `data/questions/easy/luke-john.txt`: `What happened to Zacharias because he did not believe the angel's words?`
- **REMOVE OR REPLACE** `data/questions/medium/more.txt`: `What did the angel tell Zechariah would happen to his speech until John's birth?`

### Prodigal father embraces son (`luke 15:20`)
- **KEEP / REVIEW** `data/questions/easy/core.txt`: `When the prodigal son returned, what did his father do?`
- **REMOVE OR REPLACE** `data/questions/medium/additional.txt`: `What did the father do when the prodigal son returned home?`

### Elijah double portion (`2_kings 2:9`)
- **KEEP / REVIEW** `data/questions/medium/core.txt`: `Who asked for a double portion of Elijah's spirit?`
- **REMOVE OR REPLACE** `data/questions/hard/additional.txt`: `What did Elisha ask for before Elijah was taken away?`

### Samuel Ebenezer stone (`1_samuel 7:12`)
- **KEEP / REVIEW** `data/questions/medium/last.txt`: `What did Samuel set up after Israel defeated the Philistines at Mizpah?`
- **REMOVE OR REPLACE** `data/questions/hard/last.txt`: `What did Samuel name the stone he set up after Israel's victory at Mizpah?`

### Joseph brothers money in sacks (`genesis 42:27-28`)
- **KEEP / REVIEW** `data/questions/medium/more.txt`: `What did Joseph's brothers find in their sacks on the journey home?`
- **REMOVE OR REPLACE** `data/questions/hard/more.txt`: `What did Joseph's brothers find in their sacks besides their grain on the return from Egypt?`

### David pours out Bethlehem water (`2_samuel 23:16-17`)
- **KEEP / REVIEW** `data/questions/hard/additional.txt`: `What did David do with the water his three warriors brought from Bethlehem?`
- **REMOVE OR REPLACE** `data/questions/hard/more.txt`: `What did David do with the water brought by his three warriors from Bethlehem?`

### Athens unknown god altar (`acts 17:23`)
- **KEEP / REVIEW** `data/questions/hard/core.txt`: `What inscription did Paul find on an altar in Athens?`
- **REMOVE OR REPLACE** `data/questions/hard/last.txt`: `What did Paul say the people of Athens had dedicated an altar to?`

### Hezekiah spreads letter (`2_kings 19:14`)
- **KEEP / REVIEW** `data/questions/hard/last.txt`: `What did Isaiah tell Hezekiah to spread out before the LORD?`
- **REMOVE OR REPLACE** `data/questions/hard/more.txt`: `What did Hezekiah spread out before the LORD in the temple?`

### Cornelius prayers as memorial (`acts 10:4`)
- **KEEP / REVIEW** `data/questions/hard/additional.txt`: `What did the angel tell Cornelius that his prayers and gifts had become?`
- **REMOVE OR REPLACE** `data/questions/hard/more.txt`: `What did the angel tell Cornelius had come up as a memorial before God?`

### Moses shining face (`exodus 34:29`)
- **KEEP / REVIEW** `data/questions/easy/additional.txt`: `What happened to Moses' face after he spoke with the LORD?`
- **REMOVE OR REPLACE** `data/questions/medium/more.txt`: `What happened to Moses' face when he came down from Mount Sinai?`

### Hagar God who sees (`genesis 16:13`)
- **KEEP / REVIEW** `data/questions/easy/more.txt`: `What name did Hagar give to the God who spoke to her in the wilderness?`
- **REMOVE OR REPLACE** `data/questions/hard/core.txt`: `By what name did Hagar address the LORD who spoke to her?`

### Paul and Silas praying/singing (`acts 16:25`)
- **KEEP / REVIEW** `data/questions/medium/core.txt`: `Who sang hymns with Paul in the prison at midnight?`
- **REMOVE OR REPLACE** `data/questions/hard/additional.txt`: `What did Paul and Silas do at midnight in prison?`
- **REMOVE OR REPLACE** `data/questions/hard/more.txt`: `What did Paul and Silas do at midnight while imprisoned in Philippi?`

## C. Other reference overlaps to inspect (not automatic duplicates)

- `2_kings 4:10`: `easy/additional.txt`: What did the Shunammite woman prepare for Elisha on the roof?; `hard/additional.txt`: What did the Shunammite woman place on Elisha's bed in the room she prepared?
- `2_kings 6:6`: `easy/additional.txt`: What did the LORD make float when Elisha threw a stick into the water?; `medium/more.txt`: What did Elisha throw into the water to make the iron axe head float?
- `acts 16:14`: `easy/last.txt`: What did Lydia sell in Philippi?; `hard/core.txt`: Which seller of purple became a believer at Philippi?
- `acts 8:38`: `medium/additional.txt`: What did Philip and the Ethiopian official do when they came to water?; `medium/core.txt`: Who baptized the Ethiopian official on the road?
- `exodus 17:15`: `medium/more.txt`: What did Moses call the altar he built after Israel defeated Amalek?; `hard/more.txt`: What did Moses build after Israel defeated Amalek?
- `genesis 1:1`: `easy/core.txt`: Which is the first book of the Bible?; `easy/genesis.txt`: In the beginning, what did God create along with the heavens?
- `genesis 28:12`: `easy/genesis.txt`: In Jacob's dream, what were the angels of God doing on the stairway?; `medium/core.txt`: What did Jacob see reaching to heaven in his dream?
- `genesis 2:7`: `easy/genesis.txt`: From what did the LORD God form the man?; `easy/genesis.txt`: What did the LORD God breathe into the man's nostrils?
- `genesis 32:30`: `easy/more.txt`: What did Jacob name the place where he wrestled until daybreak?; `hard/more.txt`: At Peniel, whom did Jacob say he had seen face to face?
- `genesis 3:19`: `easy/genesis.txt`: How did God say Adam would eat bread from then on?; `easy/genesis.txt`: Finish God's words to Adam: "For you are dust, and you shall...
- `jeremiah 36:4`: `hard/additional.txt`: What did Jeremiah dictate to Baruch after the LORD's word came to him?; `hard/core.txt`: Who wrote Jeremiah's words on a scroll as the prophet dictated?
- `john 10:11`: `easy/core.txt`: Jesus said, "I am the good ___."; `easy/luke-john.txt`: What did Jesus say the good shepherd does for the sheep?
- `john 18:10`: `easy/luke-john.txt`: Which disciple drew a sword and cut off the ear of the high priest's servant?; `hard/core.txt`: What was the name of the servant whose ear Peter cut off?
- `joshua 6:20`: `easy/core.txt`: Which city's walls fell flat when the people shouted?; `easy/more.txt`: What did the people shout before Jericho's wall fell?
- `joshua 7:20-21`: `easy/last.txt`: What did Achan hide under the floor of his tent?; `medium/last.txt`: What did Achan confess that he had taken from Jericho?
- `luke 1:13`: `easy/luke-john.txt`: What name did the angel tell Zacharias to give his son?; `medium/core.txt`: Who was the father of John the Baptist?
- `luke 22:19`: `easy/core.txt`: Jesus broke the bread at the Last Supper and said, "This is my ___."; `easy/luke-john.txt`: When Jesus gave the bread at the Last Supper, he said, "Do this in ___ of me."
- `luke 2:7`: `easy/core.txt`: Where did Mary lay the newborn Jesus?; `easy/luke-john.txt`: Why was the newborn Jesus laid in a feeding trough?
- `mark 15:21`: `easy/core.txt`: Who was compelled to carry Jesus' cross?; `hard/core.txt`: Simon of Cyrene was the father of which two men?
- `tobit 12:15`: `medium/core.txt`: In which book does Raphael reveal that he is a holy angel?; `hard/core.txt`: Raphael says he is one of how many holy angels who present prayers?

## D. Implementation rules
1. Match the full original question row before editing; do not modify unrelated questions.
2. Keep the six pipe-separated fields: question | correct | wrong | wrong | wrong | reference.
3. When moving a row, remove it from the original file and add it once in the destination.
4. Do not blindly delete all shared-reference questions; some test distinct facts.
5. Run `npm run questions`, then any existing question validation/tests.
6. Review scripture quotations against one named translation and retain deuterocanonical coverage if SoundFaith is intended for Catholic users.
7. Keep a log of applied changes and unresolved items.

## E. Short code-agent prompt
> Apply the explicit EDIT, REMOVE, and MOVE instructions in this correction file to `data/questions/`. For duplicate groups, retain one question per repeated fact and remove only clear redundancies; do not remove distinct questions just because their references match. Leave translation/reference review items unchanged but report them. Preserve the pipe-delimited format, run `npm run questions`, and report changes and any failures.

## Limitation
The proposed corrections address identifiable problems and repeated facts in the supplied snapshot. They do not establish that all remaining questions and citations are biblically accurate. A passage-by-passage check is still needed for a fully verified release.

## Implementation log
- Applied the listed `EDIT` and `REMOVE` actions, and moved the four specified rows between levels as requested.
- Removed the repeated rows in section B. In section C, removed the Achan repeat; retained the other listed overlaps where the questions ask about different details.
- Left the three `REVIEW_TRANSLATION` rows and both `REVIEW_REFERENCE` rows unchanged for a human translation/reference decision.
- The full `npm run questions` command reports 437 easy, 158 medium, and 150 hard questions, below the 1,098-per-level requirement. It also reports 49 wording/reference review warnings. The generator now checks coverage before writing JSON, so a failed run leaves the app's existing JSON files alone.
- Fixed one additional answer giveaway reported by the validator in `easy/luke-john.txt` (`John 16:33`).
