"""
Test Results Parser

This script parses test execution outputs to extract structured test results.

Input:
    - stdout_file: Path to the file containing standard output from test execution
    - stderr_file: Path to the file containing standard error from test execution

Output:
    - JSON file containing parsed test results with structure:
      {
          "tests": [
              {
                  "name": "test_name",
                  "status": "PASSED|FAILED|SKIPPED|ERROR"
              },
              ...
          ]
      }
"""

import dataclasses
import json
import sys
from enum import Enum
from pathlib import Path
from typing import List


class TestStatus(Enum):
    """The test status enum."""

    PASSED = 1
    FAILED = 2
    SKIPPED = 3
    ERROR = 4


@dataclasses.dataclass
class TestResult:
    """The test result dataclass."""

    name: str
    status: TestStatus

### DO NOT MODIFY THE CODE ABOVE ###
### Implement the parsing logic below ###


def _vitest_status_to_enum(raw: str) -> TestStatus:
    s = (raw or '').lower()
    if s == 'passed':
        return TestStatus.PASSED
    if s == 'failed':
        return TestStatus.FAILED
    if s in ('skipped', 'pending'):
        return TestStatus.SKIPPED
    if s in ('error', 'errors'):
        return TestStatus.ERROR
    return TestStatus.FAILED


def _extract_vitest_json_blob(text: str) -> dict | None:
    """Find and parse the Vitest JSON report object inside stdout/stderr text."""
    for candidate in (text.strip(), text):
        if not candidate:
            continue
        for marker in (
            '{"numTotalTestSuites"',
            '{"numTotalTests"',
            '{"numFailedTestSuites"',
            '{"testResults"',
        ):
            start = candidate.find(marker)
            if start == -1:
                continue
            blob = candidate[start:]
            end = blob.rfind('}')
            if end == -1:
                continue
            blob = blob[: end + 1]
            try:
                data = json.loads(blob)
            except json.JSONDecodeError:
                continue
            if isinstance(data, dict) and 'testResults' in data:
                return data
    return None


def _results_from_vitest_report(data: dict) -> List[TestResult]:
    out: List[TestResult] = []
    for tr in data.get('testResults', []):
        assertions = tr.get('assertionResults') or []
        file_name = Path(str(tr.get('name') or 'unknown_file')).name
        if assertions:
            for ar in assertions:
                name = str(ar.get('fullName') or ar.get('title') or 'unknown')
                if '/app/' in name:
                    name = Path(name).name
                out.append(TestResult(name=name, status=_vitest_status_to_enum(ar.get('status', ''))))
        else:
            status = _vitest_status_to_enum(str(tr.get('status', 'failed')))
            message = str(tr.get('message') or '').replace('\n', ' ')
            snippet = message[:160] if message else ''
            if '/app/' in snippet or '/Users/' in snippet:
                snippet = 'transform_or_collect_error'
            label = f'{file_name}::{snippet}' if snippet else file_name
            out.append(TestResult(name=label, status=status))
    return out


def _results_from_verbose_lines(combined: str) -> List[TestResult]:
    out: List[TestResult] = []
    for line in combined.splitlines():
        stripped = line.strip()
        if stripped.startswith('✓') or stripped.startswith('√'):
            name = stripped[1:].strip()
            if name:
                out.append(TestResult(name=name, status=TestStatus.PASSED))
        elif stripped.startswith('×') or stripped.startswith('✗') or stripped.startswith('✕'):
            name = stripped[1:].strip()
            if name:
                out.append(TestResult(name=name, status=TestStatus.FAILED))
    return out


def parse_test_output(stdout_content: str, stderr_content: str) -> List[TestResult]:
    """
    Parse the test output content and extract test results.

    Args:
        stdout_content: Content of the stdout file
        stderr_content: Content of the stderr file

    Returns:
        List of TestResult objects

    Note to implementer:
        - Implement the parsing logic here
        - Use regular expressions or string parsing to extract test results
        - Create TestResult objects for each test found
    """
    combined = (stdout_content or '') + '\n' + (stderr_content or '')

    data = _extract_vitest_json_blob(stdout_content or '')
    if data is None:
        data = _extract_vitest_json_blob(combined)

    if data is not None:
        results = _results_from_vitest_report(data)
        if results:
            return results

    results = _results_from_verbose_lines(combined)
    if results:
        return results

    if 'FAIL' in combined or 'Error:' in combined or 'error TS' in combined:
        return [TestResult(name='vitest_suite', status=TestStatus.ERROR)]

    return []


### Implement the parsing logic above ###
### DO NOT MODIFY THE CODE BELOW ###


def export_to_json(results: List[TestResult], output_path: Path) -> None:
    """
    Export the test results to a JSON file.

    Args:
        results: List of TestResult objects
        output_path: Path to the output JSON file
    """
    json_results = {
        'tests': [
            {'name': result.name, 'status': result.status.name} for result in results
        ]
    }

    with open(output_path, 'w') as f:
        json.dump(json_results, f, indent=2)


def main(stdout_path: Path, stderr_path: Path, output_path: Path) -> None:
    """
    Main function to orchestrate the parsing process.

    Args:
        stdout_path: Path to the stdout file
        stderr_path: Path to the stderr file
        output_path: Path to the output JSON file
    """
    # Read input files
    with open(stdout_path) as f:
        stdout_content = f.read()
    with open(stderr_path) as f:
        stderr_content = f.read()

    # Parse test results
    results = parse_test_output(stdout_content, stderr_content)

    # Export to JSON
    export_to_json(results, output_path)


if __name__ == '__main__':
    if len(sys.argv) != 4:
        print('Usage: python parsing.py <stdout_file> <stderr_file> <output_json>')
        sys.exit(1)

    main(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]))