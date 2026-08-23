import { useState, useEffect, useRef } from "react";

function ChurchComboBox({ churches, value, onChange }) {
  const [searchText, setSearchText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const [animateIn, setAnimateIn] = useState(false);

  const selectedChurch = churches.find((c) => c.id === Number(value));

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Bisag unsa imong e type as long as existing data siya mao ra ang mo show sa dropdown.
  const filteredChurches = churches.filter((church) =>
    church.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  const handleSelect = (church) => {
    onChange(church.id);
    setSearchText("");
    setIsOpen(false);
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setAnimateIn(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimateIn(false);
    }
  }, [isOpen]);

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        type="text"
        placeholder="Search or select a church..."
        className="w-full border border-gray-300 rounded px-3 py-2"
        value={isOpen ? searchText : selectedChurch ? selectedChurch.name : ""}
        onFocus={() => {
          setIsOpen(true);
          setSearchText("");
        }}
        onChange={(e) => setSearchText(e.target.value)}
      />

      {isOpen && (
        <div
          className={`absolute z-10 mt-1 w-full bg-white border border-gray-300 
            rounded shadow-lg max-h-64 overflow-y-auto transition-all duration-150 
            ${animateIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`}
        >
          {filteredChurches.length === 0 && (
            <div className="px-3 py-2 text-gray-400 text-sm">
              No churches found
            </div>
          )}
          {filteredChurches.map((church) => (
            <div
              key={church.id}
              // IG HUMAN NIMO CLICK SA CHURCH DATA IYANG E SHOW DIDTO SA DROPDOWN(COMBOBOX NGA GE GAMIT SA STEPINFORMATION)
              onClick={() => handleSelect(church)}
              className="px-3 py-2 cursor-pointer hover:bg-blue-50"
            >
              <div className="font-medium text-gray-900">{church.name}</div>
              {church.address && (
                <div className="text-sm text-gray-500">{church.address}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ChurchComboBox;
