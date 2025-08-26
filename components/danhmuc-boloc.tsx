"use client"

import { useState, useEffect } from "react"

const PriceFilter = () => {
  const [filterState, setFilterState] = useState({
    brand: [] as string[],
    cpu: [] as string[],
    screen: [] as string[],
    ram: [] as string[],
    ssd: [] as string[],
    vga: [] as string[],
  })

  const [activePopover, setActivePopover] = useState<string | null>(null)
  const [activeDropdown, setActiveDropdown] = useState(false)
  const [priceRange, setPriceRange] = useState({
    min: 15790000,
    max: 54990000,
    minPopup: 8490000,
    maxPopup: 52990000,
  })

  // Filter options data
  const filterOptions = {
    brand: ["ACER", "ASUS", "DELL", "HP", "LENOVO", "MSI", "APPLE", "GIGABYTE", "SAMSUNG", "LG"],
    cpu: [
      "Intel Core i3",
      "Intel Core i5",
      "Intel Core i7",
      "Intel Core i9",
      "AMD Ryzen 3",
      "AMD Ryzen 5",
      "AMD Ryzen 7",
      "AMD Ryzen 9",
      "Intel Ultra 5",
      "Intel Ultra 7",
      "Apple M1",
      "Apple M2",
      "Apple M3",
    ],
    screen: ["11.6 inch", "13.3 inch", "14 inch", "15.6 inch", "16 inch", "17.3 inch"],
    ram: ["4 GB", "8 GB", "16 GB", "32 GB", "64 GB"],
    ssd: ["128 GB", "256 GB", "512 GB", "1 TB", "2 TB", "Không có SSD"],
    vga: [
      "Intel UHD Graphics",
      "Intel Iris Xe",
      "AMD Radeon Graphics",
      "NVIDIA GeForce GTX 1650",
      "NVIDIA GeForce RTX 3050",
      "NVIDIA GeForce RTX 4050",
      "NVIDIA GeForce RTX 4060",
      "NVIDIA GeForce RTX 4070",
      "Apple M1 GPU",
      "Apple M2 GPU",
      "Apple M3 GPU",
    ],
  }

  // Styles object
  const styles = {
    container: {
      width: "100%",
      borderBottom: "1px solid #e5e7eb",
    },
    filterBar: {
      maxWidth: "1280px",
      margin: "0 auto",
      display: "flex",
      flexWrap: "wrap" as const,
      gap: "8px",
      padding: "8px",
    },
    filterButton: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "8px 16px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      backgroundColor: "white",
      cursor: "pointer",
      fontSize: "14px",
      transition: "background-color 0.2s",
    },
    filterButtonHover: {
      backgroundColor: "#f9fafb",
    },
    popover: {
      position: "absolute" as const,
      top: "100%",
      left: "0",
      marginTop: "8px",
      backgroundColor: "white",
      borderRadius: "6px",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      zIndex: 50,
      border: "1px solid #e5e7eb",
      display: "none",
    },
    popoverActive: {
      display: "block",
    },
    popoverContent: {
      padding: "16px",
      display: "flex",
      flexDirection: "column" as const,
      gap: "16px",
    },
    popoverHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    popoverTitle: {
      fontWeight: "500",
      fontSize: "16px",
    },
    closeButton: {
      color: "#9ca3af",
      cursor: "pointer",
      background: "none",
      border: "none",
      padding: "4px",
    },
    checkboxContainer: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "8px",
      maxHeight: "192px",
      overflowY: "auto" as const,
    },
    checkboxLabel: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      cursor: "pointer",
    },
    checkbox: {
      width: "16px",
      height: "16px",
      borderRadius: "4px",
      border: "1px solid #d1d5db",
    },
    buttonGroup: {
      display: "flex",
      gap: "8px",
    },
    clearButton: {
      flex: 1,
      padding: "8px 16px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      backgroundColor: "white",
      cursor: "pointer",
      fontSize: "14px",
    },
    applyButton: {
      flex: 1,
      padding: "8px 16px",
      backgroundColor: "#3b82f6",
      color: "white",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "14px",
    },
    mainFilter: {
      width: "320px",
    },
    mainFilterContent: {
      position: "fixed" as const,
      display: "flex",
      alignItems: "center",
      border: "1px solid #e5e7eb",
    },
    mainFilterDialog: {
      backgroundColor: "white",
      borderRadius: "8px",
      padding: "24px",
      maxWidth: "1024px",
      width: "100%",
      maxHeight: "90vh",
      borderRadius: "6px",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      overflowY: "auto" as const,
    },
    mainFilterHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "24px",
    },
    mainFilterTitle: {
      fontSize: "18px",
      fontWeight: "600",
    },
    filterGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "32px",
      marginBottom: "32px",
    },
    filterSection: {
      display: "flex",
      flexDirection: "column" as const,
    },
    filterSectionTitle: {
      fontSize: "14px",
      fontWeight: "500",
      marginBottom: "16px",
    },
    filterSectionContent: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "8px",
      maxHeight: "120px",
      overflowY: "auto" as const,
    },
    priceInputContainer: {
      display: "flex",
      justifyContent: "space-between",
      gap: "16px",
      marginBottom: "16px",
    },
    priceInput: {
      width: "120px",
      padding: "8px 12px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      textAlign: "center" as const,
      fontSize: "14px",
    },
    rangeContainer: {
      position: "relative" as const,
      height: "20px",
      margin: "20px 0",
    },
    rangeSlider: {
      position: "absolute" as const,
      width: "100%",
      height: "4px",
      backgroundColor: "#e5e7eb",
      borderRadius: "2px",
      top: "50%",
      transform: "translateY(-50%)",
    },
    rangeProgress: {
      position: "absolute" as const,
      height: "4px",
      backgroundColor: "#3b82f6",
      borderRadius: "2px",
      top: "50%",
      transform: "translateY(-50%)",
    },
    rangeInput: {
      position: "absolute" as const,
      width: "100%",
      height: "4px",
      top: "50%",
      transform: "translateY(-50%)",
      background: "none",
      pointerEvents: "none" as const,
      appearance: "none" as const,
      WebkitAppearance: "none" as const,
      MozAppearance: "none" as const,
    },
    sortContainer: {
      marginLeft: "auto",
      position: "relative" as const,
    },
    sortLabel: {
      fontSize: "14px",
      color: "#6b7280",
      marginRight: "8px",
    },
    dropdown: {
      position: "relative" as const,
    },
    dropdownContent: {
      position: "absolute" as const,
      top: "100%",
      right: "0",
      marginTop: "8px",
      width: "192px",
      backgroundColor: "white",
      borderRadius: "6px",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      zIndex: 50,
      border: "1px solid #e5e7eb",
      display: "none",
    },
    dropdownContentActive: {
      display: "block",
    },
    dropdownItem: {
      width: "100%",
      padding: "8px 16px",
      textAlign: "left" as const,
      backgroundColor: "white",
      border: "none",
      cursor: "pointer",
      fontSize: "14px",
    },
  }

  // Format price to Vietnamese currency
  const formatPrice = (value: number): string => {
    return new Intl.NumberFormat("vi-VN").format(value) + "đ"
  }

  // Handle checkbox change
  const handleCheckboxChange = (filterType: keyof typeof filterState, value: string, checked: boolean) => {
    setFilterState((prev) => ({
      ...prev,
      [filterType]: checked ? [...prev[filterType], value] : prev[filterType].filter((item) => item !== value),
    }))
  }

  // Clear specific filter
  const clearFilter = (filterType: keyof typeof filterState) => {
    setFilterState((prev) => ({
      ...prev,
      [filterType]: [],
    }))
    setActivePopover(null)
  }

  // Clear all filters
  const clearAllFilters = () => {
    setFilterState({
      brand: [],
      cpu: [],
      screen: [],
      ram: [],
      ssd: [],
      vga: [],
    })
  }

  // Apply filters
  const applyFilters = () => {
    console.log("Applied all filters:", filterState)
    setActivePopover(null)
  }

  // Apply specific filter
  const applyFilter = (filterType: keyof typeof filterState) => {
    console.log(`Applied ${filterType} filter:`, filterState[filterType])
    setActivePopover(null)
  }

  // Toggle popover
  const togglePopover = (popoverName: string) => {
    setActivePopover(activePopover === popoverName ? null : popoverName)
  }

  // Close popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest(".filter-relative")) {
        setActivePopover(null)
        setActiveDropdown(false)
      }
    }

    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [])

  // Render checkbox list
  const renderCheckboxList = (filterType: keyof typeof filterState, location: "main" | "popup") => {
    return filterOptions[filterType].map((option) => (
      <label key={option} style={styles.checkboxLabel}>
        <input
          type="checkbox"
          style={styles.checkbox}
          checked={filterState[filterType].includes(option)}
          onChange={(e) => handleCheckboxChange(filterType, option, e.target.checked)}
        />
        <span style={{ fontSize: location === "main" ? "12px" : "14px" }}>{option}</span>
      </label>
    ))
  }

  // SVG Icons
  const FilterIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M6 12h12m-9 6h6" />
    </svg>
  )

  const ChevronDownIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )

  const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )

  return (
    <div style={styles.container}>
      <div style={styles.filterBar}>
        {/* Main Filter Button */}
        <div className="filter-relative" style={{ position: "relative" }}>
          <button
            style={styles.filterButton}
            onClick={() => togglePopover("main")}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = styles.filterButtonHover.backgroundColor)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
          >
            <FilterIcon />
            Bộ lọc
            <ChevronDownIcon />
          </button>

          <div
            style={{
              ...styles.popover,
              ...styles.mainFilter,
              ...(activePopover === "main" ? styles.popoverActive : {}),
            }}
          >
            <div style={styles.mainFilterContent}>
              <div style={styles.mainFilterDialog}>
                {/* Header */}
                <div style={styles.mainFilterHeader}>
                  <h2 style={styles.mainFilterTitle}>Bộ lọc</h2>
                  <button style={styles.closeButton} onClick={() => setActivePopover(null)}>
                    <CloseIcon />
                  </button>
                </div>

                {/* Filter Content */}
                <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                  {/* Row 1 */}
                  <div style={styles.filterGrid}>
                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>Tình trạng sản phẩm</h3>
                      <label style={styles.checkboxLabel}>
                        <input type="checkbox" style={styles.checkbox} />
                        <span style={{ fontSize: "12px" }}>Hiện sản phẩm hết hàng</span>
                      </label>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>Giá</h3>
                      <div style={styles.priceInputContainer}>
                        <input type="text" style={styles.priceInput} value={formatPrice(priceRange.min)} readOnly />
                        <input type="text" style={styles.priceInput} value={formatPrice(priceRange.max)} readOnly />
                      </div>
                      <div style={styles.rangeContainer}>
                        <div style={styles.rangeSlider}></div>
                        <div
                          style={{
                            ...styles.rangeProgress,
                            left: "0%",
                            width: "100%",
                          }}
                        ></div>
                      </div>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>Hãng</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("brand", "main")}</div>
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div style={styles.filterGrid}>
                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>CPU</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("cpu", "main")}</div>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>RAM</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("ram", "main")}</div>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>SSD</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("ssd", "main")}</div>
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div style={styles.filterGrid}>
                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>Kích thước màn hình</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("screen", "main")}</div>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>Nhu cầu sử dụng</h3>
                      <label style={styles.checkboxLabel}>
                        <input type="checkbox" style={styles.checkbox} />
                        <span style={{ fontSize: "12px" }}>Văn phòng</span>
                      </label>
                    </div>

                    <div style={styles.filterSection}>
                      <h3 style={styles.filterSectionTitle}>VGA</h3>
                      <div style={styles.filterSectionContent}>{renderCheckboxList("vga", "main")}</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", justifyContent: "center", gap: "16px", paddingTop: "16px" }}>
                    <button
                      style={{
                        padding: "8px 32px",
                        border: "1px solid #ef4444",
                        color: "#ef4444",
                        borderRadius: "6px",
                        backgroundColor: "white",
                        cursor: "pointer",
                      }}
                      onClick={clearAllFilters}
                    >
                      Bỏ chọn
                    </button>
                    <button
                      style={{
                        padding: "8px 32px",
                        backgroundColor: "#3b82f6",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                      onClick={applyFilters}
                    >
                      Xem kết quả
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Individual Filter Buttons */}
        {Object.keys(filterOptions).map((filterKey) => {
          const filterType = filterKey as keyof typeof filterOptions
          const displayNames = {
            brand: "Hãng",
            cpu: "CPU",
            screen: "Kích thước màn hình",
            ram: "RAM",
            ssd: "SSD",
            vga: "VGA",
          }

          return (
            <div key={filterType} className="filter-relative" style={{ position: "relative" }}>
              <button
                style={styles.filterButton}
                onClick={() => togglePopover(filterType)}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = styles.filterButtonHover.backgroundColor)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
              >
                {displayNames[filterType]}
                <ChevronDownIcon />
              </button>

              <div
                style={{
                  ...styles.popover,
                  width: "320px",
                  ...(activePopover === filterType ? styles.popoverActive : {}),
                }}
              >
                <div style={styles.popoverContent}>
                  <div style={styles.popoverHeader}>
                    <h3 style={styles.popoverTitle}>{displayNames[filterType]}</h3>
                    <button style={styles.closeButton} onClick={() => setActivePopover(null)}>
                      <CloseIcon />
                    </button>
                  </div>

                  <div style={styles.checkboxContainer}>{renderCheckboxList(filterType, "popup")}</div>

                  <div style={styles.buttonGroup}>
                    <button style={styles.clearButton} onClick={() => clearFilter(filterType)}>
                      Bỏ chọn
                    </button>
                    <button style={styles.applyButton} onClick={() => applyFilter(filterType)}>
                      Xem kết quả
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Sort Dropdown */}
        <div style={styles.sortContainer}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={styles.sortLabel}>Xếp theo:</span>
            <div className="filter-relative" style={styles.dropdown}>
              <button
                style={styles.filterButton}
                onClick={() => setActiveDropdown(!activeDropdown)}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = styles.filterButtonHover.backgroundColor)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
              >
                Nổi bật
                <ChevronDownIcon />
              </button>

              <div
                style={{
                  ...styles.dropdownContent,
                  ...(activeDropdown ? styles.dropdownContentActive : {}),
                }}
              >
                {["Nổi bật", "Tên từ A-Z", "Tên từ Z-A", "Giá tăng dần", "Giá giảm dần"].map((option) => (
                  <button
                    key={option}
                    style={styles.dropdownItem}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
                    onClick={() => setActiveDropdown(false)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PriceFilter
