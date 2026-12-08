// Custom ProfileSelectTile component for dropdown
// Indian States List
const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const ProfileSelectTile = ({
  title,
  name,
  value,
  handleInputChange,
  options,
  placeholder,
  required,
}) => {
  return (
    <label className="block">
      <span className="label mb-1.5 block text-muted">{title}</span>
      <select
        name={name}
        value={value}
        onChange={handleInputChange}
        className="min-h-tap w-full border border-line bg-canvas px-3 text-ink focus:border-ink focus:outline-none"
        required={required}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
};

export { ProfileSelectTile, INDIAN_STATES };
