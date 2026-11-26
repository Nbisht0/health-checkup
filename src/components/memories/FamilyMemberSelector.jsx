export default function FamilyMemberSelector({
  id = 'memory-family-member',
  label = 'Associated Family Member (Optional)',
  familyMembers = [],
  value = '',
  onChange,
  disabled = false,
  includeAllOption = false,
  allLabel = 'All family members',
  noneLabel = 'No specific family member',
  helperText = '',
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#18222D]">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none disabled:bg-[#F8F7F4] disabled:text-[#64748B]"
      >
        <option value="">{includeAllOption ? allLabel : noneLabel}</option>
        {familyMembers.map((member) => (
          <option key={member._id} value={member._id}>
            {member.name}
            {member.relationship ? ` (${member.relationship})` : ''}
          </option>
        ))}
      </select>
      {helperText ? <p className="text-xs text-[#64748B]">{helperText}</p> : null}
    </div>
  );
}
