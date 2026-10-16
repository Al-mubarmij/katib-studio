/**
 * THE CARD AND THE BOX, IN A CHUNK OF THEIR OWN (ADR 0237 C-4; ADR 0129's budget). A page with
 * no comment and no box open needs neither, so the margin fetches them the first time it has
 * a card to show or a box to open (`loadCardParts` in `CommentMargin.tsx`), and the Comments
 * tab, itself loaded on demand, takes the same card from here.
 */
export { MarginCard as CommentCard } from './SuggestionCard'
export { CommentComposer } from './CommentComposer'
