const choice = (prompt, options, answer, explanation, visual = null) => ({ type: 'multiple_choice', prompt, choices: options, answer, explanation, visual });
const match = (prompt, pairs, explanation) => ({ type: 'matching', prompt, pairs: pairs.map((p) => p[0]), choices: pairs.map((p) => p[1]), answer: pairs.map((_, i) => i), explanation });
const order = (prompt, steps, explanation) => ({ type: 'sequence', prompt, choices: steps, answer: steps.map((_, i) => i), explanation });
const cards = [
  [1, 'Mathematics', 'Count and add', '🔢', [
    choice('How many apples are there altogether?', ['4','5','6'], 1, 'Two apples and three apples make five.', ['🍎🍎','🍎🍎🍎']),
    choice('Take away two stars from five. How many remain?', ['2','3','4'], 1, 'Five take away two leaves three.', ['⭐️⭐️⭐️⭐️⭐️','− ⭐️⭐️']),
    order('Put these numbers in increasing order.', ['1','2','3','4'], 'Count forward from one to four.')
  ]],
  [2, 'Mathematics', 'Tens and ones', '🧱', [
    choice('What is the value of 4 in 42?', ['4','40','2'], 1, 'Four tens are forty.', ['40 + 2']),
    match('Match each number to its place value.', [['23','2 tens and 3 ones'],['15','1 ten and 5 ones'],['31','3 tens and 1 one']], 'The left digit counts tens.'),
    choice('Which number has 6 tens and 2 ones?', ['26','62','60'], 1, 'Six tens and two ones make 62.')
  ]],
  [3, 'Mathematics', 'Equal groups', '🍊', [
    choice('How many oranges are in three equal groups?', ['7','9','12'], 1, 'Three groups of three make nine.', ['🍊🍊🍊','🍊🍊🍊','🍊🍊🍊']),
    choice('Four groups of five make how many?', ['9','20','25'], 1, '4 × 5 = 20.'),
    choice('Share 12 beads equally between 3 children. How many each?', ['3','4','6'], 1, '12 ÷ 3 = 4.')
  ]],
  [4, 'Mathematics', 'Fraction shapes', '🟪', [
    choice('What fraction is shaded?', ['1/4','2/4','3/4'], 2, 'Three of four equal squares are shaded.', ['🟪🟪🟪⬜']),
    choice('Which fraction equals one half?', ['2/4','1/4','3/4'], 0, 'Two quarters cover the same amount as one half.'),
    choice('Which is larger?', ['1/3','1/6','They are equal'], 0, 'A third is larger than a sixth of the same whole.')
  ]],
  [5, 'Mathematics', 'Decimals and factors', '📐', [
    choice('What is the value of 3 in 2.35?', ['3 ones','3 tenths','3 hundredths'], 1, 'The first place after the decimal is tenths.'),
    choice('Which number is a factor of 18?', ['5','6','8'], 1, '18 divides exactly by 6.'),
    order('Arrange these decimals from smallest to largest.', ['0.2','0.5','1.1','1.8'], 'Compare ones first, then tenths.')
  ]],
  [1, 'English', 'Naming words', '🐈', [
    choice('Which word names the animal?', ['runs','cat','the'], 1, 'Cat names an animal.', ['🐈']),
    match('Match the picture to its word.', [['🐟','fish'],['🌳','tree'],['☀️','sun']], 'Naming words identify things.'),
    order('Make a sentence.', ['The','dog','runs.'], 'A sentence begins with a capital letter and tells a complete idea.')
  ]],
  [2, 'English', 'Describing words', '🎨', [
    choice('Which word describes the kite in “a red kite”?', ['a','red','kite'], 1, 'Red describes its colour.'),
    match('Match each describing word to the example.', [['tall','🌳'],['cold','🧊'],['round','⚽']], 'Adjectives describe things.'),
    order('Make a sentence.', ['The','blue','bird','sings.'], 'The words make a complete sentence.')
  ]],
  [3, 'English', 'Past tense', '🕒', [
    choice('Yesterday she ___ to school.', ['walk','walked','walking'], 1, 'Walked describes a past action.'),
    match('Match the present word to its past form.', [['jump','jumped'],['play','played'],['look','looked']], 'These regular verbs add -ed.'),
    order('Make a past-tense sentence.', ['We','played','outside.'], 'Played tells us the action happened in the past.')
  ]],
  [4, 'English', 'Find the main idea', '📖', [
    choice('A paragraph says bees visit flowers and carry pollen. What is its main idea?', ['Bees help pollinate flowers','Flowers have colours','Bees are large'], 0, 'Carrying pollen is the central idea.'),
    choice('Which detail supports “Plants need water”?', ['A dry plant wilts','A pot is round','A leaf is green'], 0, 'Wilting when dry is evidence for the idea.'),
    choice('A story has a beginning, middle and end. Which comes last?', ['Beginning','Middle','End'], 2, 'The end completes the story.')
  ]],
  [5, 'English', 'Point of view', '✍️', [
    choice('Which sentence uses first person?', ['I found a shell.','She found a shell.','They found a shell.'], 0, 'I signals a first-person narrator.'),
    choice('A narrator says “I felt nervous.” What can you infer?', ['The narrator felt worried','Everyone was worried','It was raining'], 0, 'The narrator describes their own feeling.'),
    choice('Which is evidence for “It may have rained”?', ['A wet umbrella','A closed book','A loud bell'], 0, 'A wet umbrella is a clue, though it is not proof.')
  ]],
  [1, 'Hindi', 'स्वर पहचान', '🔤', [
    choice('इनमें स्वर कौन सा है?', ['क','अ','म'], 1, 'अ एक स्वर है।'),
    match('अक्षर को शब्द से मिलाएँ।', [['अ','अनार'],['आ','आम'],['इ','इमली']], 'शब्द की पहली ध्वनि सुनें।'),
    order('स्वरों को सही क्रम में रखें।', ['अ','आ','इ','ई'], 'ये स्वर वर्णमाला के क्रम में हैं।')
  ]],
  [2, 'Hindi', 'मात्राएँ', '📝', [
    choice('क + ा से क्या बनता है?', ['कि','का','कु'], 1, 'क में ा लगाने से का बनता है।'),
    match('व्यंजन और मात्रा से बने अक्षर मिलाएँ।', [['क + ि','कि'],['क + ु','कु'],['क + ी','की']], 'मात्रा स्वर की ध्वनि बदलती है।'),
    choice('नीचे में ई की मात्रा किसमें है?', ['की','कि','का'], 0, 'की में ी की मात्रा है।')
  ]],
  [3, 'Hindi', 'संज्ञा', '🏠', [
    choice('इनमें स्थान का नाम कौन सा है?', ['चलना','दिल्ली','सुंदर'], 1, 'दिल्ली एक स्थान का नाम है।'),
    match('नाम को उसकी श्रेणी से मिलाएँ।', [['राम','व्यक्ति'],['दिल्ली','स्थान'],['पुस्तक','वस्तु']], 'संज्ञा किसी का नाम बताती है।'),
    choice('वाक्य में संज्ञा चुनें। “सीमा पढ़ती है।”', ['पढ़ती','सीमा','है'], 1, 'सीमा एक व्यक्ति का नाम है।')
  ]],
  [4, 'Hindi', 'विशेषण', '🌈', [
    choice('“नीला आकाश” में विशेषण कौन सा है?', ['आकाश','नीला','में'], 1, 'नीला आकाश की विशेषता बताता है।'),
    match('वस्तु को उसकी विशेषता से मिलाएँ।', [['बर्फ','ठंडी'],['आम','मीठा'],['कोयल की आवाज़','मधुर']], 'विशेषण संज्ञा की विशेषता बताते हैं।'),
    choice('“लंबा पेड़” में पेड़ कैसा है?', ['लंबा','छोटा','गोल'], 0, 'लंबा पेड़ का वर्णन करता है।')
  ]],
  [5, 'Hindi', 'क्रिया और काल', '⏳', [
    choice('“वह खेल रहा है” कौन सा काल है?', ['वर्तमान','भूत','भविष्य'], 0, 'काम अभी हो रहा है।'),
    match('वाक्य को काल से मिलाएँ।', [['वह खेला','भूत'],['वह खेलता है','वर्तमान'],['वह खेलेगा','भविष्य']], 'क्रिया से समय का पता चलता है।'),
    choice('भविष्य काल चुनें।', ['मैं गया','मैं जाऊँगा','मैं जाता हूँ'], 1, 'जाऊँगा आने वाले समय को बताता है।')
  ]],
  [1, 'EVS', 'Our senses', '👀', [
    match('Match each sense to its organ.', [['See','Eyes'],['Hear','Ears'],['Smell','Nose']], 'Our sense organs help us notice the world.'),
    choice('Which sense helps you notice a bell ringing?', ['Sight','Hearing','Taste'], 1, 'Ears help us hear.'),
    choice('Which organ helps you taste food?', ['Tongue','Eyes','Ears'], 0, 'The tongue helps us taste.')
  ]],
  [2, 'EVS', 'Plants and growth', '🌱', [
    order('Put these plant stages in order.', ['Seed','Sprout','Young plant','Mature plant'], 'A seed can sprout and grow into a mature plant.'),
    choice('What helps a plant grow?', ['Water and light','Plastic and metal','Only darkness'], 0, 'Most green plants need water and light.'),
    choice('Which part usually takes in water from soil?', ['Roots','Flowers','Petals'], 0, 'Roots absorb water.')
  ]],
  [3, 'EVS', 'Saving water', '💧', [
    choice('Which action saves water?', ['Leave the tap running','Close the tap while brushing','Spill drinking water'], 1, 'Closing the tap prevents waste.'),
    order('Put these rainwater collection steps in order.', ['Rain falls on a roof','A gutter collects water','Water flows into a tank'], 'A gutter can carry roof water to a tank.'),
    choice('Which water is suitable for drinking?', ['Clean potable water','Any dirty puddle','Water mixed with soap'], 0, 'Drink water that is safe for drinking.')
  ]],
  [4, 'Science', 'States of matter', '🧊', [
    match('Match each state to an example.', [['Solid','Ice cube'],['Liquid','Water'],['Gas','Water vapour']], 'Water can exist in three states.'),
    choice('What happens when ice melts?', ['It becomes liquid water','It becomes rock','It disappears forever'], 0, 'Melting changes a solid into a liquid.'),
    choice('Which spreads to fill a container?', ['Gas','Solid block','Ice cube'], 0, 'A gas spreads through the available space.')
  ]],
  [5, 'Science', 'Food chains', '🐸', [
    order('Arrange this food chain from producer to predator.', ['Grass','Grasshopper','Frog','Snake'], 'Energy passes from plants to animals that eat them.'),
    choice('What is the producer in this chain?', ['Grass','Frog','Snake'], 0, 'Grass makes food using sunlight.'),
    choice('What might eat the grasshopper?', ['Frog','Grass','Sun'], 0, 'The frog can eat the grasshopper.')
  ]],
  [3, 'Social Science', 'Map directions', '🧭', [
    match('Match each direction to its opposite.', [['North','South'],['East','West']], 'North and south are opposites, as are east and west.'),
    choice('The sun generally rises in the east. Which direction is opposite east?', ['North','West','South'], 1, 'West is opposite east.'),
    choice('On a north-up map, which side is north?', ['Top','Bottom','Right'], 0, 'North is at the top of a north-up map.')
  ]],
  [4, 'Computer Literacy', 'Instructions in order', '💻', [
    order('Arrange the steps for drawing a square.', ['Draw one side','Turn 90 degrees','Repeat three more times'], 'Four equal sides and right-angle turns form a square.'),
    choice('What is a sequence in a program?', ['Steps in order','A random colour','A picture only'], 0, 'A sequence is an ordered set of instructions.'),
    choice('If a turn happens before a move, what may change?', ['The drawing path','The number of letters','Nothing can change'], 0, 'Changing the order can change the path.')
  ]],
  [2, 'Arts', 'Colour exploration', '🖌️', [
    match('Match each colour name to its swatch.', [['Red','🟥'],['Blue','🟦'],['Yellow','🟨']], 'These are common colour names.'),
    choice('Which colour can blue and yellow paint make?', ['Green','Purple','Orange'], 0, 'Blue and yellow pigments often mix to green.'),
    choice('Which is a warm colour?', ['Orange','Blue','Cool grey'], 0, 'Orange is commonly described as warm.')
  ]],
  [3, 'Music', 'Rhythm patterns', '🎵', [
    order('Arrange the beats from first to last.', ['Beat 1: clap','Beat 2: tap','Beat 3: clap'], 'A rhythm is a pattern of sounds and rests.'),
    choice('Which pattern repeats clap, tap?', ['Clap, tap, clap, tap','Clap, clap, tap, tap','Tap, tap, clap, clap'], 0, 'The two-beat pattern repeats.'),
    choice('What does tempo describe?', ['Speed of the beat','Only loudness','The song title'], 0, 'Tempo is how fast or slow the beat goes.')
  ]],
  [1, 'Physical Education', 'Moving safely', '🏃', [
    order('Put these activity stages in order.', ['Gentle warm-up','Active play','Cool down'], 'Warm up before play and cool down afterward.'),
    choice('What should you do when thirsty during play?', ['Drink water','Keep running without a break','Skip all rest'], 0, 'Take a water break when needed.'),
    choice('Which helps a team game?', ['Taking turns','Pushing others','Ignoring the rules'], 0, 'Taking turns helps everyone participate.')
  ]]
];

export const BUILTIN_ACTIVITIES = cards.map(([grade, subject, title, icon, tasks], index) => ({
  id: 'built-in-' + index, grade, subject, title, icon, tasks
}));
