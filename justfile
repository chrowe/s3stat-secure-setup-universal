set shell := ["zsh", "-cu"]

default:
  @just --list

install:
  cd source && npm install

run:
  cd source && npx electron .
