const rows = [
  [1,'Mathematics','Taking away','Subtraction finds how many remain after some are taken away.','Five apples minus two apples leaves three apples.','5 - 2 = ?',['2','3','7'],1,'5 - 2 = ___','3'],
  [2,'Mathematics','Place value to 100','A digit has a value based on its place.','In 34, 3 means three tens and 4 means four ones.','What is the value of 4 in 42?',['4','40','2'],1,'In 25, the tens digit is ___.','2'],
  [3,'Mathematics','Equal groups','Multiplication can represent equal groups.','Three groups of four make 12.','How many are in 3 groups of 4?',['7','12','16'],1,'2 groups of 5 make ___.','10'],
  [4,'Mathematics','Equivalent fractions','Equivalent fractions name the same amount.','One half is the same amount as two quarters.','Which equals one half?',['2/4','1/4','3/4'],0,'1/2 = ___/4','2'],
  [5,'Mathematics','Decimal place value','A decimal point separates whole numbers from fractional places.','In 2.35, 3 represents three tenths.','What does 6 mean in 1.6?',['Six ones','Six tenths','Six hundredths'],1,'In 0.4 there are four ___.','tenths'],
  [1,'English','Naming words','Nouns name people, places, animals or things.','In “The dog runs”, dog names an animal.','Which word names an animal?',['Dog','Runs','The'],0,'A word that names a thing is a ___.','noun'],
  [2,'English','Describing words','Adjectives describe nouns.','In “a red kite”, red describes the kite.','Which word describes the kite in “a blue kite”?',['A','Blue','Kite'],1,'In “a tall tree”, ___ describes the tree.','tall'],
  [3,'English','Past tense','Past tense tells about an action that happened earlier.','Today I walk; yesterday I walked.','Which word tells about the past?',['Walks','Walked','Walking'],1,'Yesterday she ___ to school.','walked'],
  [4,'English','Finding the main idea','The main idea is the most important point of a passage.','A paragraph about watering, sunlight and soil may explain what plants need.','What is the main idea of a paragraph listing plant needs?',['Plants need several things to grow','Soil is a word','The paragraph is short'],0,'Details help explain the main ___.','idea'],
  [5,'English','Comparing points of view','A narrator’s point of view shapes how a story is told.','A story told with “I” uses a first-person narrator.','Which sentence uses first person?',['She ran.','I ran.','They ran.'],1,'A narrator using “I” speaks in the ___ person.','first'],
  [1,'Hindi','स्वर पहचान','स्वर ऐसे वर्ण हैं जिनका उच्चारण स्वतंत्र रूप से होता है।','अ, आ और इ स्वर हैं।','इनमें स्वर कौन सा है?',['अ','क','म'],0,'अ के बाद आने वाला स्वर ___ है।','आ'],
  [2,'Hindi','मात्राएँ','व्यंजनों के साथ मात्राएँ स्वर की ध्वनि बताती हैं।','क के साथ ा लगाकर का बनता है।','क + ा से क्या बनता है?',['कि','का','कु'],1,'क + ि से ___ बनता है।','कि'],
  [3,'Hindi','संज्ञा','व्यक्ति, स्थान, वस्तु या भाव के नाम को संज्ञा कहते हैं।','दिल्ली एक स्थान का नाम है।','इनमें स्थान का नाम कौन सा है?',['दिल्ली','चलना','सुंदर'],0,'राम एक व्यक्ति का ___ है।','नाम'],
  [4,'Hindi','विशेषण','जो शब्द संज्ञा की विशेषता बताते हैं उन्हें विशेषण कहते हैं।','नीला आकाश में नीला आकाश का वर्णन करता है।','बड़े घर में विशेषण कौन सा है?',['घर','बड़ा','में'],1,'मीठा आम में ___ विशेषण है।','मीठा'],
  [5,'Hindi','क्रिया और काल','क्रिया के रूप से काम होने का समय पता चल सकता है।','रीना पढ़ती है वर्तमान काल का उदाहरण है।','भूतकाल का उदाहरण कौन सा है?',['वह पढ़ता है','वह पढ़ा','वह पढ़ेगा'],1,'जो काम पहले हुआ हो वह ___ काल है।','भूत'],
  [1,'EVS','Our senses','Our senses help us notice the world around us.','We use our eyes to see colours.','Which sense organ helps us see?',['Eyes','Ears','Nose'],0,'We hear with our ___.','ears'],
  [2,'EVS','Needs of plants','Plants need water and suitable light to grow.','A plant near a window can receive sunlight.','What do plants need to grow?',['Water','Plastic','A pencil'],0,'Plants often use sunlight and ___.','water'],
  [3,'EVS','Water in daily life','Water is used for drinking, washing and growing food.','Closing a tap after use helps save water.','Which action saves water?',['Leaving a tap open','Closing a tap','Spilling water'],1,'Water used again can be ___ .','reused'],
  [4,'Science','States of matter','Solids keep their shape, liquids flow and gases spread to fill a container.','Ice is solid and water is liquid.','Which is a liquid?',['Ice','Water','Water vapour'],1,'Ice is a ___.','solid'],
  [5,'Science','Food chains','A food chain shows how energy passes between living things.','Grass can be eaten by a grasshopper, which can be eaten by a frog.','What eats grass in the example?',['Frog','Grasshopper','Sun'],1,'A food chain shows the transfer of ___.','energy'],
  [3,'Social Science','Directions on maps','The four main directions are north, south, east and west.','On many maps north is shown at the top.','Which direction is opposite north?',['East','South','West'],1,'The sun rises in the ___.','east'],
  [5,'Social Science','Using timelines','A timeline places events in chronological order.','A timeline can show events from earliest to latest.','What does chronological order mean?',['Earliest to latest','Largest to smallest','Random order'],0,'A line showing events in time order is a ___.','timeline']
];

export const EXTRA_LESSONS = rows.map(([grade, subject, topic, explanation, example, prompt, choices, answer, blankPrompt, blankAnswer], i) => ({
  id: 'extra-' + i, grade, subject, topic, explanation, example,
  check: { prompt, choices, answer, blankPrompt, blankAnswer, statement: explanation, truth: true }
}));
