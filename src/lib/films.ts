export interface Film {
  slug: string;
  title: string;
  year: number;
  director: string;
  minutes: number;
  about: string;
  genres: string[];
  cast: string[];
  poster: string;
  /** A full film that is in the public domain, streamed from the Internet Archive. */
  video?: string;
  /** A YouTube id. */
  trailer?: string;
  note?: string;
}

const free = (slug: string, title: string, year: number, minutes: number, director: string, cast: string[], genres: string[], file: string, about: string, note?: string): Film =>
  ({ slug, title, year, minutes, director, cast, genres, about, note, poster: `/posters/${slug}.webp`, video: `https://archive.org/download/${file.split('/').map(encodeURIComponent).join('/')}` });
const modern = (slug: string, title: string, year: number, minutes: number, director: string, cast: string[], genres: string[], poster: string, trailer: string, about: string): Film =>
  ({ slug, title, year, minutes, director, cast, genres, about, trailer, poster: `https://image.tmdb.org/t/p/w500/${poster}.jpg` });

export const films: Film[] = [
  free('the-general', 'The General', 1926, 79, 'Buster Keaton and Clyde Bruckman', ['Buster Keaton', 'Marion Mack', 'Glen Cavender'], ['Comedy', 'Action', 'War'], 'The_General_Buster_Keaton/The_General.mp4', 'Union spies steal a railway engineer’s beloved locomotive with his sweetheart aboard, so he chases them alone through enemy country.'),
  free('charade', 'Charade', 1963, 113, 'Stanley Donen', ['Cary Grant', 'Audrey Hepburn', 'Walter Matthau'], ['Thriller', 'Comedy', 'Romance'], 'charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie/Charade_READY.mp4', 'A widow in Paris is hunted by three men who want the fortune her husband stole, and helped by a stranger who keeps changing his name.'),
  free('nosferatu', 'Nosferatu', 1922, 93, 'F. W. Murnau', ['Max Schreck', 'Greta Schröder', 'Gustav von Wangenheim'], ['Horror', 'Fantasy'], 'nosferatu_201508/dom-6567newnosferatu.mp4', 'A young clerk travels to a lonely castle to sell a house, and the count who buys it brings the plague home with him.'),
  free('his-girl-friday', 'His Girl Friday', 1940, 92, 'Howard Hawks', ['Cary Grant', 'Rosalind Russell', 'Ralph Bellamy'], ['Comedy', 'Romance'], 'his_girl_friday/his_girl_friday.mp4', 'An editor has one day and one enormous story to stop his best reporter, who is also his former wife, from marrying someone else.'),
  free('metropolis', 'Metropolis', 1927, 149, 'Fritz Lang', ['Brigitte Helm', 'Alfred Abel', 'Gustav Fröhlich'], ['Science fiction', 'Drama'], 'metropolis-1927-english-titles/Metropolis-1927-EnglishTitles.ia.mp4', 'In a city split between towers and machine halls, the ruler’s son goes below ground and finds the workers who keep it all running.', 'This is a large file, so it needs a good connection.'),
  free('house-on-haunted-hill', 'House on Haunted Hill', 1959, 75, 'William Castle', ['Vincent Price', 'Carol Ohmart', 'Elisha Cook Jr.'], ['Horror', 'Mystery'], 'house_on_haunted_hill_ipod/house_on_haunted_hill.mp4', 'A millionaire offers five strangers ten thousand dollars each if they can last one night locked inside a house with a murderous past.'),
  free('safety-last', 'Safety Last!', 1923, 74, 'Fred C. Newmeyer and Sam Taylor', ['Harold Lloyd', 'Mildred Davis', 'Bill Strother'], ['Comedy', 'Romance'], 'silent-safety-last/Safety Last!.mp4', 'A shop clerk who has been boasting about his success ends up climbing the outside of a department store, and hanging from its clock.'),
  free('the-cabinet-of-dr-caligari', 'The Cabinet of Dr. Caligari', 1920, 74, 'Robert Wiene', ['Werner Krauss', 'Conrad Veidt', 'Lil Dagover'], ['Horror', 'Mystery'], 'TheCabinetOfDr.Caligari1920FULLMOVIE/The Cabinet of Dr. Caligari (1920) FULL MOVIE.mp4', 'A showman arrives at a town fair with a sleepwalker who can see the future, and the murders begin that same night.'),
  free('detour', 'Detour', 1945, 68, 'Edgar G. Ulmer', ['Tom Neal', 'Ann Savage', 'Claudia Drake'], ['Noir', 'Crime'], 'Detour/Detour.mp4', 'A pianist hitchhiking to California takes a dead man’s car and name, then gives a lift to the one woman who knows.'),
  free('sherlock-jr', 'Sherlock Jr.', 1924, 45, 'Buster Keaton', ['Buster Keaton', 'Kathryn McGuire', 'Joe Keaton'], ['Comedy', 'Fantasy'], 'sherlockjr1924_201909/Sherlock Jr. - Buster Keaton (1924) HD [720p].mp4', 'A film projectionist falls asleep at work, walks into the screen, and becomes the great detective he always wanted to be.'),
  free('my-man-godfrey', 'My Man Godfrey', 1936, 95, 'Gregory La Cava', ['William Powell', 'Carole Lombard', 'Alice Brady'], ['Comedy', 'Romance'], 'MyManGodfrey1936/MyManGodfrey1936.mp4', 'A socialite wins a scavenger hunt by bringing in a “forgotten man” from the city dump, then hires him as the family butler.'),
  free('the-phantom-of-the-opera', 'The Phantom of the Opera', 1925, 106, 'Rupert Julian', ['Lon Chaney', 'Mary Philbin', 'Norman Kerry'], ['Horror', 'Romance'], 'ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4', 'Beneath the Paris Opera lives a masked man who will do anything to make one singer a star, and to keep her.'),
  free('the-gold-rush', 'The Gold Rush', 1925, 87, 'Charlie Chaplin', ['Charlie Chaplin', 'Georgia Hale', 'Mack Swain'], ['Comedy', 'Adventure'], 'the-gold-rush-film-1925/The-Gold-Rush-1925.mp4', 'The Little Tramp goes to the Klondike to get rich, and finds snow, hunger, a boiled boot and a dancer named Georgia.', 'This copy has no music.'),
  free('battleship-potemkin', 'Battleship Potemkin', 1925, 73, 'Sergei Eisenstein', ['Aleksandr Antonov', 'Vladimir Barsky', 'Grigori Aleksandrov'], ['Drama', 'War'], 'PhantasmagoriaTheater-BattleshipPotemkin1925396/PhantasmagoriaTheater-BattleshipPotemkin1925396.mp4', 'Sailors served rotten meat take over their ship, and the people of Odessa come out to cheer them, right up to the steps.'),
  free('a-trip-to-the-moon', 'A Trip to the Moon', 1902, 13, 'Georges Méliès', ['Georges Méliès', 'Bleuette Bernon', 'François Lallement'], ['Science fiction', 'Fantasy'], 'ATripToTheMoonGeorgeMelies/A Trip to the Moon-George Méliès.mp4', 'Six astronomers are fired from a cannon into the eye of the Moon, and must then get away from the people who live there.'),
  free('the-great-train-robbery', 'The Great Train Robbery', 1903, 10, 'Edwin S. Porter', ['Broncho Billy Anderson', 'Justus D. Barnes', 'A. C. Abadie'], ['Western', 'Crime'], 'TheGreatTrainRobbery1903/TheGreatTrainRobbery1903.mp4', 'Four outlaws hold up a steam train and ride for the hills. Ten minutes long, and one of the first westerns.'),

  modern('dune-part-two', 'Dune: Part Two', 2024, 167, 'Denis Villeneuve', ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'], ['Science fiction', 'Adventure'], '1pdfLvkbY9ohJlCjQH2CZjjYVvJ', 'Way9Dexny3w', 'Paul Atreides joins the Fremen to avenge his family, and tries to escape the terrible future he keeps seeing.'),
  modern('oppenheimer', 'Oppenheimer', 2023, 181, 'Christopher Nolan', ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'], ['Drama', 'History'], '8Gxv8gSFCU0XGDykEGv7zR1n2ua', 'uYPbbksJxIg', 'The physicist who led the making of the atomic bomb is praised for it, then put on trial over what he believes.'),
  modern('across-the-spider-verse', 'Spider-Man: Across the Spider-Verse', 2023, 140, 'Joaquim Dos Santos, Kemp Powers and Justin K. Thompson', ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac'], ['Animation', 'Action'], '8Vt6mWEReuy4Of61Lnj5Xj704m8', 'cqGjhVJWtEg', 'Miles Morales meets a whole society of Spider-People, and learns the rule he is expected to live by.'),
  modern('blade-runner-2049', 'Blade Runner 2049', 2017, 164, 'Denis Villeneuve', ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas'], ['Science fiction', 'Drama'], 'gajva2L0rPYkEWjzgFlBXCAVBE5', 'gCcx85zbxz4', 'A blade runner digs up a secret that sends him looking for a man who vanished thirty years ago.'),
  modern('interstellar', 'Interstellar', 2014, 169, 'Christopher Nolan', ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'], ['Science fiction', 'Drama'], 'gEU2QniE6E77NI6lCU6MxlNBvIx', 'zSWdZVtXT7E', 'With Earth’s crops failing, a pilot leaves his children behind to look for a new home on the far side of a wormhole.'),
  modern('inception', 'Inception', 2010, 148, 'Christopher Nolan', ['Leonardo DiCaprio', 'Elliot Page', 'Joseph Gordon-Levitt'], ['Science fiction', 'Thriller'], 'oYuLEt3zVCKq57qu2F8dT7NIa6f', 'YoHD9XEInc0', 'A thief who steals secrets from dreams is offered a way home if he can plant an idea instead.'),
  modern('the-dark-knight', 'The Dark Knight', 2008, 152, 'Christopher Nolan', ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'], ['Action', 'Crime'], 'qJ2tW6WMUDux911r6m7haRef0WH', 'EXeTwQWrcwY', 'Batman, a police lieutenant and a district attorney have the mob beaten, until the Joker arrives.'),
  modern('the-matrix', 'The Matrix', 1999, 136, 'Lana Wachowski and Lilly Wachowski', ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'], ['Science fiction', 'Action'], 'f89U3ADr1oiB1s9GkdPOEpXUk5H', 'vKQi3bBA1y8', 'A hacker is offered the truth about his world in the form of a red pill, and takes it.'),
  modern('pulp-fiction', 'Pulp Fiction', 1994, 154, 'Quentin Tarantino', ['John Travolta', 'Samuel L. Jackson', 'Uma Thurman'], ['Crime', 'Comedy'], 'd5iIlFn5s0ImszYzBPb8JPIfbXD', 's7EdQ4FqbhY', 'Two hitmen, a boxer, a gangster’s wife and a pair of diner robbers cross paths out of order in Los Angeles.'),
  modern('the-shawshank-redemption', 'The Shawshank Redemption', 1994, 142, 'Frank Darabont', ['Tim Robbins', 'Morgan Freeman', 'Bob Gunton'], ['Drama'], '9cqNxx0GxF0bflZmeSMuL5tnGzr', 'PLl99DlL6b4', 'A banker given two life sentences makes a friend, a library and a very patient plan.'),
  modern('the-godfather', 'The Godfather', 1972, 175, 'Francis Ford Coppola', ['Marlon Brando', 'Al Pacino', 'James Caan'], ['Crime', 'Drama'], '3bhkrj58Vtu7enYsRolD1fZdja1', 'UaVTIH8mujA', 'The youngest son of a crime family wants nothing to do with the business, until someone shoots his father.'),
  modern('2001-a-space-odyssey', '2001: A Space Odyssey', 1968, 149, 'Stanley Kubrick', ['Keir Dullea', 'Gary Lockwood', 'Douglas Rain'], ['Science fiction'], 've72VxNqjGM69Uky4WTo2bK6rfq', 'oR_e9y-bka0', 'A black slab found on the Moon sends a crew towards Jupiter with a computer that never makes mistakes.'),
  modern('12-angry-men', '12 Angry Men', 1957, 97, 'Sidney Lumet', ['Henry Fonda', 'Lee J. Cobb', 'Martin Balsam'], ['Drama', 'Crime'], 'ow3wq89wM8qd5X7hWKxiRfsFf9C', 'TEN-2uTi2c0', 'Eleven jurors are ready to send a teenager to his death. The twelfth would like to talk about it first.'),
];

const time = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);
export const facts = (f: Film) => `${f.year}, ${time(f.minutes)}`;
