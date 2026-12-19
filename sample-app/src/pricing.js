// A small shop pricing module with code-quality issues for Sonar to find
// Issues include: unused variables, duplicated strings, long function, 
// == instead of ===, var instead of let/const, missing error handling,
// console.log debug lines, TODO comment, magic numbers, empty catch block,
// redundant boolean return

/**
 * Calculates the total price for items in a shopping cart
 * @param {Array} items - Array of item objects with price and quantity
 * @param {string} customerType - Type of customer (VIP, regular, wholesale)
 * @returns {number} Total price including tax
 */
export function calculateTotal(items, customerType) {
  // TODO: Implement proper customer type validation
  var subtotal = 0;  // Using 'var' instead of 'let'
  
  for (var i = 0; i < items.length; i++) {  // Using 'var' and '==' instead of '==='
    if (items[i].price == null) {  // Using == instead of ===
      console.log("Price is null");  // Debug line
      continue;
    }
    
    subtotal += items[i].price * items[i].qty;
  }
  
  var discount = 0;
  if (customerType == "VIP") {  // Using == instead of ===
    discount = 0.1;  // Magic number
  } else if (customerType == "wholesale") {  // Using == instead of ===
    discount = 0.2;  // Magic number
  }
  
  var total = subtotal * (1 - discount);
  const taxRate = 0.08;  // Magic number
  total = total * (1 + taxRate);  // Using magic number
  
  return Math.round(total * 100) / 100;  // Rounding to 2 decimal places
}

/**
 * Formats a price in USD
 * @param {number} amount - The price amount
 * @returns {string} Formatted price string like "USD 12.30"
 */
export function formatPrice(amount) {
  // Duplicated string literal "USD" many times
  return "USD " + amount.toFixed(2);
}

/**
 * Applies a discount to an amount
 * @param {number} amount - The original amount
 * @param {number} percent - Discount percentage (0-100)
 * @returns {number} Amount after discount or original amount if invalid
 */
export function applyDiscount(amount, percent) {
  // Missing error handling for invalid percent values
  if (percent < 0 || percent > 100) {
    return amount;  // No error handling here
  }
  
  try {
    const discount = amount * (percent / 100);
    return amount - discount;
  } catch (e) {
    // Empty catch block - not good practice
  }
  
  return amount;  // Redundant boolean return
}

// Unused variables - these should be removed
const unusedVariable1 = "This is never used";
const unusedVariable2 = 42;

export function someUnusedFunction() {
  // This function is never called
  return true;
}