/**
 * The words room codes are made of.
 *
 * Somebody reads these across a kitchen table, or down a phone, and somebody else
 * types what they heard. So each word is one a ten year old can spell, with no
 * second word that sounds the same (no pear, no petal), and no two words here are
 * one typing slip apart. Nothing rude, scary or grown-up.
 *
 * Both laptops must read a code the same way, and an older copy of the game has an
 * older list. Leave this list alone unless a word turns out to be a problem:
 * a code made with a new word cannot be typed into a game that does not know it.
 */
export const WORDS: readonly string[] = `
acrobat airport album almond alpaca amber anchor angle antenna antler apple arctic arrow aspen atlas attic
autumn avenue awning badge bagel bagpipe baker balcony bamboo banjo banner barrel basil basket beetle bench
bicycle birch bison blanket blender blimp block bluebell bluebird boat bobcat bobsled bonnet bookend
bookmark boots bounce branch breeze brick bridge broom broth brush bucket buckle buffalo bumper bunny burger
butter button cabbage cabin cactus cafe camel camera camp candle canoe canvas canyon caramel cargo carpet
castle cedar celery chess chestnut chimney cinema circus citrus cloud clover cobble cocoa coconut comet
comic compass confetti copper coral corn cotton cradle crane cricket crouton crystal cupcake cushion custard
daisy dance denim diamond dino dish dolphin domino doodle door doormat doorway dragon driftwood drizzle drum
duck dumpling eagle easel eclipse emerald eraser falafel falcon feather fence ferret fiddle field fiesta
finch firefly flag flannel fleece flipper flute foghorn forest fork fossil fountain frame frog frost fudge
funnel galaxy garage garden garlic gazebo gecko gerbil giggle ginger giraffe gizmo glacier glass glider
globe goggles goldfish goose gopher granite grape grocery grove guitar gumdrop guppy hammock hamster hedge
helmet heron hockey honey hydrant iceberg icicle igloo iguana indigo island ivory jacket jade jaguar jasmine
jelly jersey jetpack jigsaw juice jungle juniper jupiter kayak kazoo kettle kitchen kite kiwi koala ladder
ladle ladybug lagoon lake laptop laundry lavender leaf lemon library lilac lily lizard llama lobby lobster
locker lollipop lotus lullaby lunch magma magnet magpie mammoth mango maple marble marigold marina marker
meadow meerkat melody mermaid minnow mint mirror mocha moon moonbeam mouse movie muffin mural museum
mushroom music napkin nectar neptune nest nickel north notebook nutmeg oasis oatmeal ocean octopus olive
onion orange orbit orchard orchid origami ostrich otter oven oyster paintbox palace pancake panda pantry
paper paprika parasol park parrot parsley parsnip pasta patio pavement peacock pebble pecan pelican pencil
penguin picnic pigeon pillow pinball pinecone pinwheel pizza planet plaster platypus plaza plum pogo polar
poncho pond popcorn popsicle porridge portrait potato pretzel prism pumpkin puppet purple puzzle pyramid
quartz quilt raccoon radar radish raft rainbow raincoat rattle raven redwood rhino ripple river robin robot
rocket rodeo rooftop rosebud rosemary ruler saddle safari sailboat salad salmon salsa sandal sapling sardine
satchel saturn sawdust scarf school scooter seashell seesaw shell shoebox shovel shuttle signpost silver
skate skylark sled sloth smile snack sneaker snorkel snowfall snowman soap soccer sock sofa sparrow sponge
spoon spring sprout spruce squash stadium stamp star starfish statue stencil stilts sugar summer sunset
sushi swan syrup table taco tadpole teacup teapot teddy tempo tennis tent terrace thimble thunder ticket
tidepool tiger toffee tomato toolbox topaz toucan tractor trapeze tricycle trinket tripod trolley trombone
trophy trumpet tugboat tulip tumbler tundra turbine turnip turtle tuxedo twilight umbrella unicorn vanilla
velvet village violet violin volcano voyage wafer waffle wagon wallaby walrus warthog wetsuit whisker
windmill window winter wolf wombat woodland yeti zebra zigzag
`.trim().split(/\s+/)
