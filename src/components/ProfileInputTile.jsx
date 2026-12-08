import React from "react";

function ProfileInputTile({
  isDisable = true,
  title,
  name,
  value,
  placeholder,
  handleInputChange,
  required,
  type = "text",
}) {
  return (
    <label className="block flex-1">
      <span className="label mb-1.5 block text-muted">{title}</span>
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        disabled={!isDisable}
        onChange={handleInputChange}
        required={required}
        className="min-h-tap w-full border border-line bg-canvas px-3 text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none disabled:text-muted"
      />
    </label>
  );
}

export default ProfileInputTile;
