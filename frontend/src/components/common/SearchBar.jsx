import { Search } from 'lucide-react'

function SearchBar({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`input-group input-group-sm ${className}`}>
      <span className="input-group-text">
        <Search size={14} />
      </span>
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

export default SearchBar
