function Search({
  searchTerm,
  onSearchChange,
  title = 'Search Courses',
  placeholder = 'Search by course, grade, attendance, status...',
}) {
  return (
    <section className="search-card">
      <h2>{title}</h2>

      <input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </section>
  );
}

export default Search;
