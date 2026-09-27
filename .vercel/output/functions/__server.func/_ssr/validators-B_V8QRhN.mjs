//#region node_modules/.nitro/vite/services/ssr/assets/validators-B_V8QRhN.js
function validateEmail(value) {
	if (!value || value.trim().length === 0) return `Oops! Please enter your email 😊`;
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return `Hmm, that email doesn't look quite right 🤔`;
	return null;
}
function validatePassword(value) {
	if (!value) return `Oops! Please create a password 😊`;
	if (value.length < 8) return `Password needs at least 8 characters 🔐`;
	return null;
}
function validateConfirmPassword(password, confirm) {
	if (!confirm) return `Oops! Please confirm your password 😊`;
	if (password !== confirm) return `Passwords don't match! Try again 🔑`;
	return null;
}
function validateAge(value) {
	if (!value || value.trim().length === 0) return `Oops! Please enter the age 😊`;
	const num = Number(value);
	if (!Number.isFinite(num) || !Number.isInteger(num)) return `Age should be a whole number 🎂`;
	if (num < 3 || num > 18) return `Age should be between 3 and 18 🌈`;
	return null;
}
function validateTerms(checked) {
	if (!checked) return `Please agree to the Terms to continue 📜`;
	return null;
}
function validateName(value, fieldName = "name") {
	if (!value || value.trim().length === 0) return `Oops! Please enter your ${fieldName} 😊`;
	if (value.trim().length < 2) return `${fieldName[0].toUpperCase()}${fieldName.slice(1)} should be at least 2 letters ✨`;
	return null;
}
function validateInstitution(value) {
	if (!value || value.trim().length === 0) return `Oops! Please enter the institution name 🏫`;
	return null;
}
//#endregion
export { validateName as a, validateInstitution as i, validateConfirmPassword as n, validatePassword as o, validateEmail as r, validateTerms as s, validateAge as t };
