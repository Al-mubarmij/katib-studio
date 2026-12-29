/** Where she has played, for the browser to finish a place that is being typed. */
export const PlaceNames = ({ id, places }: { id: string; places: readonly string[] }) => (
  <datalist id={id}>
    {places.map((place) => (
      <option key={place} value={place} />
    ))}
  </datalist>
)
