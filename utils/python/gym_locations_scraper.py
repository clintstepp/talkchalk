
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.options import Options

By = webdriver.common.by.By


def main():
    # Initialize the Chrome driver
    chrome = Service(ChromeDriverManager().install())
    options = Options()
    # options.headless = True
    options.add_argument('window-size=1550x1080')
    options.binary_location = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

    driver = webdriver.Chrome(service=chrome, options=options)
    driver.implicitly_wait(6)

    # Open the URL
    driver.get('https://www.mountainproject.com/gyms')

    # Wait until the divs with class 'area' are loaded
    WebDriverWait(driver, 10).until(
        EC.presence_of_all_elements_located((By.CLASS_NAME, 'area')))

    # Parse the page source with BeautifulSoup
    soup = BeautifulSoup(driver.page_source, 'html.parser')

    # Find all divs with class 'area'
    areas = soup.find_all('div', class_='area')

    # Initialize an empty list to hold the data
    data = []
    proceed = False
    # Loop through each area
    for area in areas:
        # Find the 'a' tag and get its href attribute
        url = area.find('a')['href']

        # Extract the state from the URL
        state = url.split('/')[-1]

        # Skip if the state is 'washington-dc'
        if state == 'washington-dc':
            continue
        elif state == "quebec":
            proceed = True
        if not proceed:
            continue
        # Open the new tab
        driver.execute_script(f'window.open("{url}", "_blank");')

        # Switch to the new tab (note: it assumes that the new tab is the last one)
        driver.switch_to.window(driver.window_handles[-1])

        # Wait until the divs with class 'col-lg-6' are loaded
        WebDriverWait(driver, 10).until(
            EC.presence_of_all_elements_located((By.CLASS_NAME, 'col-lg-6')))

        # Parse the page source of the new tab with BeautifulSoup
        soup = BeautifulSoup(driver.page_source, 'html.parser')

        # Find all divs with class 'col-lg-6'
        divs = soup.find_all('div', class_='col-lg-6')

        # Loop through each div
        for div in divs:
            # Find the tbody in the div
            tbody = div.find('tbody')

            # Loop through each tr in the tbody
            for tr in tbody.find_all('tr'):
                # Get the tds
                tds = tr.find_all('td')

                # Get the location name, remove unwanted characters
                location_name = tds[0].find(
                    'a').text.replace('\u2026', '').strip()

                # Get the URL of the location
                location_url = tds[0].find('a')['href']

                # Open the location URL in a new tab
                driver.execute_script(
                    f'window.open("{location_url}", "_blank");')

                # Switch to the new tab
                driver.switch_to.window(driver.window_handles[-1])

                # Wait until the div with class 'gym-info' is loaded
                WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.CLASS_NAME, 'gym-info')))

                # Parse the page source of the new tab with BeautifulSoup
                soup = BeautifulSoup(driver.page_source, 'html.parser')

                # Find the div with class 'gym-info'
                gym_info = soup.find('div', class_='gym-info')

                # Get the address
                address = gym_info.find('a', href=lambda href: href and href.startswith(
                    'https://maps.google.com')).text.strip()

                # Append the data to the list
                data.append((location_name, address, state))

                # Write the data to a text file
                with open('data.txt', 'a') as f:
                    f.write(str((location_name, address, state)) + ',\n')

                # Close the new tab
                driver.close()

                # Switch back to the previous tab
                driver.switch_to.window(driver.window_handles[-1])

        # Close the new tab
        driver.close()

        # Switch back to the original tab
        driver.switch_to.window(driver.window_handles[0])

    # Close the driver
    driver.quit()


if __name__ == "__main__":
    main()
