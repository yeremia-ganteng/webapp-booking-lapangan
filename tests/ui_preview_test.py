import os
import re
import pytest
from playwright.sync_api import expect

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREVIEW_URL = os.environ.get("PREVIEW_URL", "http://127.0.0.1:4173/preview/")
RESULTS = os.path.join(ROOT, "test-results")


def test_desktop_booking_flow(page):
    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(PREVIEW_URL)
    expect(page.get_by_role("heading", name=re.compile("Main sekarang"))).to_be_visible()
    page.screenshot(path=os.path.join(RESULTS, "preview-desktop-home.png"), full_page=True)

    page.get_by_role("tab", name=re.compile("Lapangan Futsal")).click()
    expect(page.get_by_role("heading", name="Jadwal hari ini")).to_be_visible()
    page.get_by_role("button", name="11.00", exact=False).first.click()
    expect(page.get_by_role("heading", name="Siap main?")).to_be_visible()
    page.get_by_label("Nama lengkap").fill("Rani Pratama")
    page.get_by_label("Nomor WhatsApp").fill("081234567890")
    page.get_by_role("button", name="Bayar Rp", exact=False).click()
    expect(page.get_by_role("heading", name="Bayar dengan QRIS")).to_be_visible()
    expect(page.get_by_role("img", name="Kode QR pembayaran", exact=False)).to_be_visible()
    page.screenshot(path=os.path.join(RESULTS, "preview-desktop-payment.png"))

    page.get_by_role("button", name="Saya sudah bayar").click()
    expect(page.get_by_role("heading", name="Pembayaran diterima")).to_be_visible()
    page.get_by_role("button", name="Buka bukti booking", exact=False).click()
    expect(page.get_by_role("heading", name="Bukti booking")).to_be_visible()
    page.screenshot(path=os.path.join(RESULTS, "preview-desktop-receipt.png"))


def test_mobile_layout_has_no_horizontal_overflow_and_booking_works(page):
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(PREVIEW_URL)
    expect(page.get_by_role("navigation", name="Navigasi mobile")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1
    page.screenshot(path=os.path.join(RESULTS, "preview-mobile-home.png"), full_page=True)

    page.get_by_role("tab", name=re.compile("Lapangan Futsal")).click()
    page.get_by_role("button", name="11.00", exact=False).first.click()
    expect(page.get_by_role("heading", name="Siap main?")).to_be_visible()
    page.get_by_label("Nama lengkap").fill("Budi Santoso")
    page.get_by_label("Nomor WhatsApp").fill("+62 812-3456-7890")
    page.get_by_role("button", name="Bayar Rp", exact=False).click()
    expect(page.get_by_role("heading", name="Bayar dengan QRIS")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1
    page.screenshot(path=os.path.join(RESULTS, "preview-mobile-payment.png"))


def test_invalid_contact_keeps_user_input_and_shows_actionable_error(page):
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(PREVIEW_URL)
    page.get_by_role("tab", name=re.compile("Lapangan Futsal")).click()
    page.get_by_role("button", name="11.00", exact=False).first.click()
    page.get_by_label("Nama lengkap").fill("A")
    page.get_by_label("Nomor WhatsApp").fill("123")
    page.get_by_role("button", name="Bayar Rp", exact=False).click()
    expect(page.get_by_text("Masukkan nama minimal dua karakter.")).to_be_visible()
    expect(page.get_by_label("Nama lengkap")).to_have_value("A")
    expect(page.get_by_label("Nomor WhatsApp")).to_have_value("123")
