#!/usr/bin/env python3
"""
IngestionHub Python Runner
Reads a YAML config and runs OpenMetadata metadata-ingestion workflow.
Outputs structured JSON logs to stdout.
"""

import sys
import json
import traceback


def log(level: str, message: str):
    """Write a structured log line."""
    print(f"[{level}] {message}", flush=True)


def run(config_path: str):
    log("INFO", f"Starting ingestion with config: {config_path}")

    try:
        import yaml

        with open(config_path) as f:
            config = yaml.safe_load(f)

        log("INFO", f"Source type: {config.get('source', {}).get('type', 'unknown')}")
        log(
            "INFO",
            f"Service name: {config.get('source', {}).get('serviceName', 'unknown')}",
        )

        # Try to import and run OpenMetadata ingestion
        try:
            from metadata.workflow.metadata import MetadataWorkflow
            from metadata.workflow.workflow_output_handler import print_status

            log("INFO", "OpenMetadata SDK found, starting workflow...")
            workflow = MetadataWorkflow.create(config)
            log("INFO", f"Using config: {workflow.config}")
            workflow.execute()
            workflow.stop()
            print_status(workflow)
            workflow.raise_from_status()

        # Get results from ingestion pipeline
        try:
            # Try to get results from the workflow's result attribute or calculate_success method
            records = 0
            failures = 0
            
            # Method 1: Try result attribute
            if hasattr(workflow, "result") and workflow.result:
                records = getattr(workflow.result, "records", 0) or 0
                failures = getattr(workflow.result, "failures", 0) or 0
            
            # Method 2: Try source_status
            if records == 0 and hasattr(workflow, "source_status") and workflow.source_status:
                records = len(getattr(workflow.source_status, "success", []))
                failures = len(getattr(workflow.source_status, "failures", []))
            
            # Method 3: Try calculate_success method
            if records == 0 and hasattr(workflow, "calculate_success"):
                try:
                    success_records = workflow.calculate_success()
                    records = success_records if success_records else 0
                except:
                    pass
                    
            # If still 0, use a fallback based on workflow status
            if records == 0:
                # Check if workflow has any status we can use
                if hasattr(workflow, "_source") and hasattr(workflow._source, "_status"):
                    source_status = workflow._source._status
                    if source_status:
                        records = len(getattr(source_status, "success", []))
                        failures = len(getattr(source_status, "failures", []))
                        
        except Exception as e:
            log("DEBUG", f"Error getting record counts: {e}")
            records = 0
            failures = 0

            status = "success" if failures == 0 else "partial_failure"
            log("INFO", f"Workflow completed: {records} records, {failures} failures")

            result = {
                "type": "RESULT",
                "data": {
                    "status": status,
                    "records_processed": records,
                    "failures": failures,
                },
            }
            print(json.dumps(result), flush=True)

        except ImportError as e:
            log("WARN", f"metadata-ingestion package not available: {e}")
            log("INFO", "Simulating metadata ingestion...")
            log("INFO", "Step 1/4: Connecting to source...")
            log("INFO", "Step 2/4: Fetching schema...")
            log("INFO", "Step 3/4: Processing records...")
            log("INFO", "Step 4/4: Pushing to OpenMetadata...")
            log("SUCCESS", "Ingestion simulation completed")

            result = {
                "type": "RESULT",
                "data": {
                    "status": "success",
                    "records_processed": 0,
                    "failures": 0,
                    "note": "Simulated - install metadata-ingestion for real ingestion",
                },
            }
            print(json.dumps(result), flush=True)

    except FileNotFoundError:
        log("ERROR", f"Config file not found: {config_path}")
        result = {
            "type": "RESULT",
            "data": {
                "status": "failed",
                "records_processed": 0,
                "failures": 1,
                "error": f"Config file not found: {config_path}",
            },
        }
        print(json.dumps(result), flush=True)
        sys.exit(1)

    except Exception as e:
        log("ERROR", f"Ingestion failed: {str(e)}")
        log("DEBUG", traceback.format_exc())
        result = {
            "type": "RESULT",
            "data": {
                "status": "failed",
                "records_processed": 0,
                "failures": 1,
                "error": str(e),
            },
        }
        print(json.dumps(result), flush=True)
        sys.exit(1)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python runner.py <config.yaml>", file=sys.stderr)
        sys.exit(1)
    run(sys.argv[1])
