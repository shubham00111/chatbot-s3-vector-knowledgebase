const express = require("express");
const bodyParser = require("body-parser");
const { LambdaClient, InvokeCommand } = require("@aws-sdk/client-lambda");

const client = new LambdaClient({
  region: "ap-southeast-2", // same region as your Lambda
});

const app = express();
app.use(bodyParser.json());

app.post("/ask", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Missing 'query' in request body" });
  }

  const payload = { query };
  console.log(query);
  const command = new InvokeCommand({
    FunctionName: "triggerKnowledgeBaseRetrieval",
    Payload: Buffer.from(JSON.stringify(payload)),
  });
  try {
    const response = await client.send(command);

    const result = JSON.parse(new TextDecoder().decode(response.Payload));
    res.json({ answer: result });
    console.log(result);
    return result;
  } catch (error) {
    res.status(500).json({ error: error.message || "Error invoking lambda" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Express server listening on port ${PORT}`);
});
