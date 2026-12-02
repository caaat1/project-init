const appName = '{{PROJECT_NAME}}'

function renderApp(): void {
  const heading = document.createElement('h1')
  heading.textContent = appName
  document.body.append(heading)
}

export { renderApp }
