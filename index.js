// index.js
const weatherApi = "https://api.weather.gov/alerts/active?area="

const STATE_ABBR_PATTERN = /^[A-Z]{2}$/

// Builds the request URL for a given state abbreviation.
function buildAlertsUrl(stateAbbr) {
  return `${weatherApi}${stateAbbr}`
}

// Throws a descriptive error when the input is not a two-letter state code.
function validateStateAbbr(stateAbbr) {
  if (!stateAbbr) {
    throw new Error("Please enter a state abbreviation, such as NY.")
  }

  if (!STATE_ABBR_PATTERN.test(stateAbbr)) {
    throw new Error(`"${stateAbbr}" is not a valid state abbreviation. Use two capital letters, such as NY.`)
  }
}

// Requests active alerts for a state and returns the parsed JSON body.
function fetchAlerts(stateAbbr) {
  return fetch(buildAlertsUrl(stateAbbr)).then(response => {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}. Could not load alerts for ${stateAbbr}.`)
    }

    return response.json()
  })
}

document.addEventListener("DOMContentLoaded", initialize)

if (document.readyState !== "loading") {
  initialize()
}

function initialize() {
  const input = document.getElementById("state-input")
  const button = document.getElementById("fetch-alerts")
  const alertsDisplay = document.getElementById("alerts-display")
  const errorMessage = document.getElementById("error-message")
  const spinner = document.getElementById("loading-spinner")

  if (!input || !button || button.dataset.initialized === "true") return
  button.dataset.initialized = "true"

  function showLoadingSpinner() {
    if (spinner) spinner.style.display = "block"
  }

  function hideLoadingSpinner() {
    if (spinner) spinner.style.display = "none"
  }

  function clearError() {
    errorMessage.textContent = ""
    errorMessage.classList.add("hidden")
    errorMessage.classList.remove("error")
  }

  function displayError(message) {
    errorMessage.textContent = message
    errorMessage.classList.remove("hidden")
    errorMessage.classList.add("error")
  }

  // Renders the summary line plus one list item per alert headline.
  function displayAlerts(data) {
    alertsDisplay.textContent = ""

    const features = Array.isArray(data.features) ? data.features : []

    const summary = document.createElement("h2")
    summary.textContent = `${data.title}: ${features.length}`

    const list = document.createElement("ul")
    features.forEach(feature => {
      const item = document.createElement("li")
      item.textContent = feature.properties.headline
      list.append(item)
    })

    alertsDisplay.append(summary, list)
  }

  function handleClick() {
    const stateAbbr = input.value.trim().toUpperCase()
    input.value = ""

    Promise.resolve()
      .then(() => {
        validateStateAbbr(stateAbbr)
        showLoadingSpinner()
        return fetchAlerts(stateAbbr)
      })
      .then(data => {
        clearError()
        displayAlerts(data)
      })
      .catch(errorObject => {
        alertsDisplay.textContent = ""
        displayError(errorObject.message)
      })
      .finally(hideLoadingSpinner)
  }

  button.addEventListener("click", handleClick)
}
