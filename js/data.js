// Mock data for the prototype. Everything here is fictional; no real merchants or prices.
const COLLEGES = ["Demo Institute of Technology", "Sample University", "Example College of Engineering"];
const BLOCKS = ["Block A (Boys)", "Block B (Boys)", "Block C (Girls)", "PG cluster - Main Gate"];

const RESTAURANTS = {
  tandoor: { name: "Tandoor Tales", emoji: "🍗", cuisine: "North Indian", dist: 0.8, delivery: 40, menu: [
    { id: "t1", name: "Paneer Butter Masala + 2 Roti", price: 140, veg: true },
    { id: "t2", name: "Chicken Biryani", price: 170, veg: false },
    { id: "t3", name: "Dal Tadka Rice Bowl", price: 99, veg: true },
    { id: "t4", name: "Butter Naan (2)", price: 50, veg: true }] },
  wrap: { name: "Wrap Station", emoji: "🌯", cuisine: "Rolls & Wraps", dist: 0.5, delivery: 30, menu: [
    { id: "w1", name: "Paneer Tikka Roll", price: 89, veg: true },
    { id: "w2", name: "Egg Chicken Roll", price: 109, veg: false },
    { id: "w3", name: "Peri Peri Fries", price: 79, veg: true }] },
  dosa: { name: "Dosa Junction", emoji: "🥞", cuisine: "South Indian", dist: 1.2, delivery: 45, menu: [
    { id: "d1", name: "Masala Dosa", price: 80, veg: true },
    { id: "d2", name: "Idli Sambar (4)", price: 60, veg: true },
    { id: "d3", name: "Filter Coffee", price: 35, veg: true }] },
  brew: { name: "Brew & Bite Cafe", emoji: "☕", cuisine: "Cafe", dist: 0.3, delivery: 30, menu: [
    { id: "b1", name: "Cold Coffee", price: 89, veg: true },
    { id: "b2", name: "Grilled Sandwich", price: 99, veg: true },
    { id: "b3", name: "Choco Brownie", price: 79, veg: true }] }
};

// Live group rooms. minutesLeft is converted to a deadline at load time.
const ROOMS = [
  { id: "r1", rest: "tandoor", block: "Block A (Boys)", others: 4, othersTotal: 520, min: 600, minutesLeft: 14, dropPoint: "Block A gate" },
  { id: "r2", rest: "wrap", block: "Block C (Girls)", others: 2, othersTotal: 198, min: 300, minutesLeft: 9, dropPoint: "Block C reception" },
  { id: "r3", rest: "dosa", block: "PG cluster - Main Gate", others: 3, othersTotal: 255, min: 300, minutesLeft: 22, dropPoint: "Main gate bench" }
];

const DEALS = [
  { id: "x1", title: "Student combo: roll + fries", rest: "wrap", price: 149, was: 188, cond: "Valid with student verification. Ends Sunday.", sponsored: false, cats: ["Budget"] },
  { id: "x2", title: "Cold coffee happy hour 4-6 PM", rest: "brew", price: 69, was: 89, cond: "Dine-in or pickup only. Weekdays.", sponsored: true, cats: ["Cafe"] },
  { id: "x3", title: "Dosa + filter coffee", rest: "dosa", price: 99, was: 115, cond: "Capped at 100 redemptions per day.", sponsored: false, cats: ["Budget", "Veg"] },
  { id: "x4", title: "Biryani under 150", rest: "tandoor", price: 149, was: 170, cond: "Minimum 2 items in the order.", sponsored: false, cats: ["Budget"] }
];
