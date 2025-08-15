from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
import unittest
import time
from datetime import datetime

class ExpenseTrackerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        chrome_options = webdriver.ChromeOptions()
        chrome_options.add_argument('--start-maximized')
        cls.driver = webdriver.Chrome(options=chrome_options)
        cls.wait = WebDriverWait(cls.driver, 10)
        cls.test_email = None
        cls.test_password = "Test@123456"

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()

    def wait_for_element(self, by, value, timeout=10):
        return WebDriverWait(self.driver, timeout).until(
            EC.presence_of_element_located((by, value))
        )

    def test_01_register(self):
        """Test user registration"""
        try:
            # Navigate to register page
            self.driver.get("http://localhost:3000/register")
            time.sleep(2)

            print(f"Current URL: {self.driver.current_url}")

            # Generate unique email and timestamp
            timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
            self.__class__.test_email = f"test{timestamp}@example.com"
            print(f"Using test email: {self.__class__.test_email}")

            # Fill in the registration form
            name_field = self.wait.until(EC.presence_of_element_located((By.ID, "name")))
            name_field.clear()
            name_field.send_keys("Test User")
            print("Name entered")

            email_field = self.wait.until(EC.presence_of_element_located((By.ID, "email")))
            email_field.clear()
            email_field.send_keys(self.__class__.test_email)
            print("Email entered")

            password_field = self.wait.until(EC.presence_of_element_located((By.ID, "password")))
            password_field.clear()
            password_field.send_keys(self.test_password)
            print("Password entered")

            # Click register button
            register_button = self.wait.until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "button.btn.btn-outline-light"))
            )
            self.driver.execute_script("arguments[0].scrollIntoView(true);", register_button)
            time.sleep(1)
            print("Found register button, attempting to click")
            
            try:
                register_button.click()
            except:
                self.driver.execute_script("arguments[0].click();", register_button)
            print("Register button clicked")

            # Verify success
            success_message = self.wait.until(
                EC.presence_of_element_located((By.CLASS_NAME, "ant-message-success"))
            )
            print("Success message found:", success_message.text)
            self.assertTrue("Registration Successfull" in success_message.text)

            # Verify redirect
            time.sleep(2)
            final_url = self.driver.current_url
            print(f"Final URL: {final_url}")
            self.assertTrue("/login" in final_url)
            print("Successfully redirected to login page")

        except Exception as e:
            print(f"Registration test failed with error: {str(e)}")
            self.driver.save_screenshot(f"register_failure_{timestamp}.png")
            raise

    def test_02_login(self):
        """Test user login with newly registered account"""
        try:
            # Verify we have test credentials
            self.assertIsNotNone(self.__class__.test_email, "No test email available from registration")
            
            # Navigate to login page
            self.driver.get("http://localhost:3000/login")
            time.sleep(2)
            print(f"Current URL: {self.driver.current_url}")

            # Fill login form
            email_field = self.wait.until(EC.presence_of_element_located((By.ID, "email")))
            email_field.clear()
            email_field.send_keys(self.__class__.test_email)
            print("Email entered for login")

            password_field = self.wait.until(EC.presence_of_element_located((By.ID, "password")))
            password_field.clear()
            password_field.send_keys(self.test_password)
            print("Password entered for login")

            # Click login button
            login_button = self.wait.until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "button.btn.btn-outline-light"))
            )
            self.driver.execute_script("arguments[0].scrollIntoView(true);", login_button)
            time.sleep(1)
            print("Found login button, attempting to click")
            
            try:
                login_button.click()
            except:
                self.driver.execute_script("arguments[0].click();", login_button)
            print("Login button clicked")

            # Wait for redirect and verify we're on home page
            time.sleep(3)  # Wait for redirect to complete
            current_url = self.driver.current_url
            print(f"Current URL after login: {current_url}")
            
            # Verify redirect to home page
            self.assertEqual(current_url, "http://localhost:3000/")
            print("Successfully redirected to home page")

            # Verify we're on the main page by checking for key elements
            expense_tracker_header = self.wait.until(
                EC.presence_of_element_located((By.CLASS_NAME, "logo"))
            )
            self.assertEqual(expense_tracker_header.text, "EXPENSE TRACKER")
            print("Verified EXPENSE TRACKER header")

            # Additional verifications
            add_new_button = self.wait.until(
                EC.presence_of_element_located((By.XPATH, "//button[text()='ADD NEW']"))
            )
            self.assertTrue(add_new_button.is_displayed())
            print("Verified presence of ADD NEW button")

            # Verify user is logged in by checking for profile elements
            manage_budgets_button = self.wait.until(
                EC.presence_of_element_located((By.XPATH, "//button[text()='MANAGE BUDGETS']"))
            )
            self.assertTrue(manage_budgets_button.is_displayed())
            print("Verified presence of MANAGE BUDGETS button")

        except Exception as e:
            timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
            print(f"Login test failed with error: {str(e)}")
            self.driver.save_screenshot(f"login_failure_{timestamp}.png")
            raise

if __name__ == "__main__":
    unittest.main(verbosity=2)