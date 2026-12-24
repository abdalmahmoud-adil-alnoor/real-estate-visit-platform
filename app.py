#!/usr/bin/env python3
"""CLI entry point. Developer: Abdalmahmoud Adil Alnoor Suliman."""
import argparse, json
from realestate.service import Platform
from realestate.seed import seed
from realestate.server import serve
from realestate.calculator import mortgage

def main():
    parser = argparse.ArgumentParser(description="Real Estate and Property Visit Booking Platform")
    parser.add_argument("--db", default="realestate.db")
    sub = parser.add_subparsers(dest="command")
    s = sub.add_parser("serve", help="Seed demo data and start the web server")
    s.add_argument("--host", default="127.0.0.1"); s.add_argument("--port", type=int, default=8000)
    sub.add_parser("seed", help="Create fictional demo accounts and listings")
    sub.add_parser("analytics", help="Print district price analytics as JSON")
    c = sub.add_parser("calculator", help="Mortgage calculator")
    c.add_argument("price", type=float); c.add_argument("--down", type=float, default=0)
    c.add_argument("--rate", type=float, default=4.5); c.add_argument("--years", type=int, default=25)
    args = parser.parse_args()
    if args.command == "serve":
        serve(args.db, args.host, args.port)
    elif args.command == "seed":
        print(json.dumps(seed(Platform(args.db)), ensure_ascii=False, indent=2))
    elif args.command == "analytics":
        platform = Platform(args.db); seed(platform)
        print(json.dumps(platform.analytics(), ensure_ascii=False, indent=2))
    elif args.command == "calculator":
        print(json.dumps(mortgage(args.price, args.down, args.rate, args.years), indent=2))
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
