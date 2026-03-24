const app = require("./src/app");
const { getPort } = require("./src/config/env");

const port = getPort();

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
