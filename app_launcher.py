"""
Native Windows Desktop Application Launcher for Financial Planner & Stock Market Analyzer.
Loads the modern React web application into a native desktop window.
"""
import sys
import webview

def main():
    window = webview.create_window(
        title="Financial Planner & Stock Market Analyzer",
        url="http://localhost:3000",
        width=1280,
        height=850,
        min_size=(1000, 700),
        resizable=True
    )
    webview.start()

if __name__ == "__main__":
    main()
