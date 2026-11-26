// Public-domain classics from Project Gutenberg. id = Gutenberg book number.
export const LIBRARY = [
  { id: '1342', title: 'Pride and Prejudice', author: 'Jane Austen', blurb: 'Elizabeth Bennet, family pressure and a very proud Mr. Darcy.' },
  { id: '84', title: 'Frankenstein', author: 'Mary Shelley', blurb: 'A scientist builds life and cannot face what he made.' },
  { id: '345', title: 'Dracula', author: 'Bram Stoker', blurb: 'A solicitor travels to Transylvania and meets the Count.' },
  { id: '11', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll', blurb: 'A girl follows a white rabbit down a hole.' },
  { id: '1661', title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', blurb: 'Twelve cases for the detective of Baker Street.' },
  { id: '120', title: 'Treasure Island', author: 'Robert Louis Stevenson', blurb: 'A map, a pirate crew and a boy named Jim.' },
  { id: '43', title: 'The Strange Case of Dr Jekyll and Mr Hyde', author: 'Robert Louis Stevenson', blurb: 'A respected doctor and the man he becomes at night.' },
  { id: '35', title: 'The Time Machine', author: 'H. G. Wells', blurb: 'An inventor travels to the year 802,701.' },
  { id: '174', title: 'The Picture of Dorian Gray', author: 'Oscar Wilde', blurb: 'A portrait ages while its owner does not.' },
  { id: '55', title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum', blurb: 'A cyclone, a yellow brick road and four travellers.' },
];

export const gutenbergUrl = (id) => `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`;
