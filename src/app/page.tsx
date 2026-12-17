
"use client";

import { useEffect, useState } from "react";
import { analyzeWorkload } from "../lib/engine";
import { modelCatalog } from "../data/modelCatalog";
import type { Task, Quality, WorkloadLine } from "../lib/types";

const defaultWorkload: WorkloadLine = {
  model: modelCatalog[0].id,
  task: "chat",
  quality: "good_enough",
  requestsPerMonth: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  repeatedPrefixShare: 0.3,
  batchableShare: 0.2,
};

const currency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

export default function Home() {
  const [workload, setWorkload] =
    useState<WorkloadLine>(defaultWorkload);

  const [result, setResult] = useState<
    ReturnType<typeof analyzeWorkload> | null
  >(null);

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("llm-workload");

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WorkloadLine;

        if (
          modelCatalog.some((model) => model.id === parsed.model) &&
          typeof parsed.requestsPerMonth === "number"
        ) {
          setWorkload({ ...defaultWorkload, ...parsed });
        }
      } catch {
        console.log("Could not restore saved workload.");
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("llm-workload", JSON.stringify(workload));
    }
  }, [workload, loaded]);

  function updateField<K extends keyof WorkloadLine>(
    field: K,
    value: WorkloadLine[K]
  ) {
    setWorkload((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function calculateSavings() {
    const analysis = analyzeWorkload([workload], modelCatalog);
    setResult(analysis);
  }

  const analysisLine = result?.lines[0];

  return (
    <main className="container">
      <header className="header">
        <div className="brand">LLM COST OPTIMIZER</div>
        <h1>Make your AI usage more cost-efficient.</h1>
        <p>
          Analyze your LLM workload and discover potential savings
          without compromising your quality requirements.
        </p>
      </header>

      <section className="panel">
        <h2>1. Configure your workload</h2>

        <div className="field">
          <label>Current AI model</label>
          <select
            value={workload.model}
            onChange={(e) => updateField("model", e.target.value)}
          >
            {modelCatalog.map((model) => (
              <option key={model.id} value={model.id}>
                {model.provider} — {model.id}
              </option>
            ))}
          </select>
        </div>

        <div className="grid">
          <div className="field">
            <label>Task type</label>
            <select
              value={workload.task}
              onChange={(e) =>
                updateField("task", e.target.value as Task)
              }
            >
              <option value="chat">Chat</option>
              <option value="classification">Classification</option>
              <option value="summarisation">Summarisation</option>
              <option value="code">Code generation</option>
              <option value="rag">RAG</option>
              <option value="agentic">Agentic</option>
            </select>
          </div>

          <div className="field">
            <label>Required quality</label>
            <select
              value={workload.quality}
              onChange={(e) =>
                updateField("quality", e.target.value as Quality)
              }
            >
              <option value="frontier">Frontier</option>
              <option value="good_enough">Good enough</option>
              <option value="cheapest">Cheapest</option>
            </select>
          </div>
        </div>

        <div className="grid">
          <div className="field">
            <label>Requests per month</label>
            <input
              type="number"
              min="1"
              value={workload.requestsPerMonth}
              onChange={(e) =>
                updateField("requestsPerMonth", Number(e.target.value))
              }
            />
          </div>

          <div className="field">
            <label>Average input tokens / request</label>
            <input
              type="number"
              min="0"
              value={workload.inputTokens}
              onChange={(e) =>
                updateField("inputTokens", Number(e.target.value))
              }
            />
          </div>

          <div className="field">
            <label>Average output tokens / request</label>
            <input
              type="number"
              min="0"
              value={workload.outputTokens}
              onChange={(e) =>
                updateField("outputTokens", Number(e.target.value))
              }
            />
          </div>
        </div>

        <div className="grid">
          <div className="field">
            <label>Repeated prompt percentage: {Math.round(workload.repeatedPrefixShare * 100)}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={workload.repeatedPrefixShare * 100}
              onChange={(e) =>
                updateField(
                  "repeatedPrefixShare",
                  Number(e.target.value) / 100
                )
              }
            />
          </div>

          <div className="field">
            <label>Batchable requests: {Math.round(workload.batchableShare * 100)}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={workload.batchableShare * 100}
              onChange={(e) =>
                updateField(
                  "batchableShare",
                  Number(e.target.value) / 100
                )
              }
            />
          </div>
        </div>

        <button onClick={calculateSavings}>
          Analyze my workload
        </button>

        <p className="saved-note">
          Your workload inputs are saved in this browser.
        </p>
      </section>

      {result && analysisLine && (
        <section className="results">
          <h2>2. Your cost analysis</h2>

          <div className="grid result-grid">
            <div className="result-card">
              <span>Current monthly cost</span>
              <strong>{currency(result.currentMonthly)}</strong>
            </div>

            <div className="result-card">
              <span>Optimized monthly cost</span>
              <strong>{currency(result.optimisedMonthly)}</strong>
            </div>

            <div className="result-card highlight">
              <span>Potential monthly savings</span>
              <strong>{currency(result.monthlySavings)}</strong>
            </div>
          </div>

          <div className="panel">
            <h3>Annual savings potential</h3>
            <strong className="annual">
              {currency(Number(result.monthlySavings.toFixed(2)) * 12)}
            </strong>

            <p>
              Recommended model:{" "}
              <b>
                {modelCatalog.find(
                  (model) => model.id === analysisLine.recommendedModel
                )?.provider}{" "}
                — {analysisLine.recommendedModel}
              </b>
            </p>

            <h3>Optimization breakdown</h3>

            {analysisLine.levers.map((lever) => (
              <div className="lever" key={lever.lever}>
                <span>{lever.lever}</span>
                <strong>{currency(lever.savings)}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer>
        <p>
          Estimates are illustrative and based on the project's
          current model catalog. Verify provider pricing and feature
          availability before making purchasing decisions.
        </p>
        <p>LLM Cost Optimizer · Built for smarter AI spending</p>
      </footer>
    </main>
  );
}
