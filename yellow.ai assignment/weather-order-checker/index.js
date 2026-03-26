require("dotenv").config()
const axios = require("axios")
const fs = require("fs")

const API_KEY = process.env.API_KEY

// AI-style Apology Generator
function generateApology(customer, city, weather) {
  return `Hi ${customer}, your order to ${city} is delayed due to ${weather}. We appreciate your patience!`
}

// Fetch weather for a city
async function fetchWeather(city) {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`
    )
    return response.data.weather[0].main
  } catch (error) {
    console.error(`❌ Error fetching weather for ${city}`)
    return null // important for resilience
  }
}

// Main function
async function processOrders() {
  const orders = JSON.parse(fs.readFileSync("orders.json"))

  // Parallel API calls
  const results = await Promise.all(
    orders.map(async (order) => {
      const weather = await fetchWeather(order.city)

      if (!weather) {
        return order // skip invalid city
      }

      // Golden Flow Logic
      if (["Rain", "Snow", "Extreme"].includes(weather)) {
        order.status = "Delayed"
        order.message = generateApology(order.customer, order.city, weather)
      } else {
        order.status = "On Time"
      }

      return order
    })
  )

  // Save updated JSON
  fs.writeFileSync("updated_orders.json", JSON.stringify(results, null, 2))

  console.log("✅ Processing completed. Check updated_orders.json")
}

processOrders()