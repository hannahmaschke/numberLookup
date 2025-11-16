import { useState } from 'react';
import './App.css'; 

function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null); 
  
  const [validationError, setValidationError] = useState(null);

  const access_key = import.meta.env.VITE_API_KEY || '19b65f05c396ab480d83aa6f705fc560';

  // validation for Country Code input 
  const handleCountryCodeChange = (e) => {
    // only allow letters, max 2 chars, and force uppercase
    const value = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
    setCountryCode(value);
  };

  // API Call 
  const submitNumber = async () => {
    // validation 
    setValidationError(null); // clear old errors
    if (!phoneNumber) {
      setValidationError('Please enter a phone number.');
      return; 
    }
    // must be exactly 2 letters
    if (!/^[A-Z]{2}$/.test(countryCode)) {
      setValidationError('Country Code must be 2 letters (e.g., US, CA).');
      return; 
    }

    // set loading state 
    setIsLoading(true);
    setApiError(null);
    setResult(null);

    console.log(`Sending number: ${phoneNumber}, Country: ${countryCode}`);

    try {
      const apiResp = await fetch(
        `http://apilayer.net/api/validate?access_key=${access_key}&number=${phoneNumber}&country_code=${countryCode}`
      );

      if (!apiResp.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await apiResp.json();
      console.log(data);
      setResult(data);
      
    } catch (error) {
      console.log('Error: ', error);
      setApiError('Failed to fetch data. Please check the number and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      
      <div className="max-w-4xl mx-auto bg-gray-800 rounded-lg shadow-xl p-6">
        <h1 className="text-3xl font-bold text-center mb-6">
          International Number Lookup
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 items-end">
          
          <div>
            <label htmlFor="countryCodeInput" className="block text-sm font-medium text-gray-300 mb-1">
              Country Code (2 Letters)
            </label>
            <input
              type="text"
              id="countryCodeInput"
              className="form-input" 
              value={countryCode}
              onChange={handleCountryCodeChange} 
              placeholder="e.g., US"
              maxLength="2" 
            />
          </div>
          
          <div className="md:col-span-2">
            <label htmlFor="numberInput" className="block text-sm font-medium text-gray-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel" 
              id="numberInput"
              className="form-input" 
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g., 905446..."
            />
          </div>

          {/* submit button */}
          <div className="md:col-span-3">
            <button 
              id="submitNumberButton" 
              onClick={submitNumber} 
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md shadow-lg transition duration-300 ease-in-out disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Verifying...' : 'Validate Number'}
            </button>
          </div>
        </div>

        {/* validation error message */}
        {validationError && (
          <p className="text-red-400 text-center mb-4">{validationError}</p>
        )}

        {/* results section*/}
        {(isLoading || apiError || result) && (
          <div id="results-section" className="mt-8">
            <h2 className="text-2xl font-bold text-gray-100 mb-4">
              Validation Results
            </h2>
            {/* results table */}
            <div className="bg-gray-800 rounded-lg shadow-md border border-gray-700 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                  <tr>
                    <th scope="col" className="th-cell">Valid</th>
                    <th scope="col" className="th-cell">International</th>
                    <th scope="col" className="th-cell">Local</th>
                    <th scope="col" className="th-cell">Country</th>
                    <th scope="col" className="th-cell">Location</th>
                    <th scope="col" className="th-cell">Carrier</th>
                    <th scope="col" className="th-cell">Line Type</th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">

                  {isLoading && (
                    <tr>
                      <td colSpan="7" className="td-cell text-center text-gray-400">
                        Loading Results...
                      </td>
                    </tr>
                  )}
                  
                  {/* error state */}
                  {apiError && (
                    <tr>
                      <td colSpan="7" className="td-cell text-center text-red-400">
                        {apiError}
                      </td>
                    </tr>
                  )}

                  {/* success state for a valid number */}
                  {result && result.valid && (
                    <tr>
                      <td className="td-cell font-medium text-green-400">{result.valid.toString()}</td>
                      <td className="td-cell">{result.international_format}</td>
                      <td className="td-cell font-mono">{result.local_format}</td>
                      <td className="td-cell">{result.country_name} ({result.country_code})</td>
                      <td className="td-cell">{result.location}</td>
                      <td className="td-cell">{result.carrier}</td>
                      <td className="td-cell">{result.line_type}</td>
                    </tr>
                  )}
                  
                  {/* success state for an invalid number */}
                  {result && !result.valid && (
                     <tr>
                      <td colSpan="7" className="td-cell text-center text-yellow-400">
                        The API returned a result, but the number is invalid.
                      </td>
Two-Letter Country Code:
                    </tr>
                  )}

                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;