// src/components/Jobs/index.js

import {Component} from 'react'
import {Link} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import Header from '../Header'
import {employmentTypesList, salaryRangesList} from '../../App'
import './index.css'

class Jobs extends Component {
  state = {
    profileData: {},
    jobsData: [],
    profileApiStatus: 'INITIAL',
    jobsApiStatus: 'INITIAL',
    searchInput: '',
    activeEmploymentTypes: [],
    activeSalaryRange: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileApiStatus: 'IN_PROGRESS'})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const updatedData = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }
      this.setState({profileData: updatedData, profileApiStatus: 'SUCCESS'})
    } else {
      this.setState({profileApiStatus: 'FAILURE'})
    }
  }

  getJobs = async () => {
    this.setState({jobsApiStatus: 'IN_PROGRESS'})
    const jwtToken = Cookies.get('jwt_token')
    const {searchInput, activeEmploymentTypes, activeSalaryRange} = this.state

    const employmentTypeParam = activeEmploymentTypes.join(',')
    const salaryParam = activeSalaryRange

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypeParam}&minimum_package=${salaryParam}&search=${searchInput}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const updatedData = data.jobs.map(each => ({
        id: each.id,
        title: each.title,
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        jobDescription: each.job_description,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
        rating: each.rating,
      }))
      this.setState({jobsData: updatedData, jobsApiStatus: 'SUCCESS'})
    } else {
      this.setState({jobsApiStatus: 'FAILURE'})
    }
  }

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onChangeEmploymentType = event => {
    const {activeEmploymentTypes} = this.state
    const {value, checked} = event.target
    let updatedTypes = [...activeEmploymentTypes]

    if (checked) {
      updatedTypes.push(value)
    } else {
      updatedTypes = updatedTypes.filter(type => type !== value)
    }

    this.setState({activeEmploymentTypes: updatedTypes}, this.getJobs)
  }

  onChangeSalaryRange = event => {
    this.setState({activeSalaryRange: event.target.value}, this.getJobs)
  }

  renderProfile = () => {
    const {profileApiStatus, profileData} = this.state
    switch (profileApiStatus) {
      case 'IN_PROGRESS':
        return (
          <div data-testid="loader">
            <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
          </div>
        )
      case 'SUCCESS':
        return (
          <div className="profile-card">
            <img src={profileData.profileImageUrl} alt="profile" />
            <h1>{profileData.name}</h1>
            <p>{profileData.shortBio}</p>
          </div>
        )
      case 'FAILURE':
        return (
          <button type="button" onClick={this.getProfile}>
            Retry
          </button>
        )
      default:
        return null
    }
  }

  renderFilters = () => (
    <div className="filters-section">
      <h1>Type of Employment</h1>
      <ul>
        {employmentTypesList.map(each => (
          <li key={each.employmentTypeId}>
            <input
              type="checkbox"
              id={each.employmentTypeId}
              value={each.employmentTypeId}
              onChange={this.onChangeEmploymentType}
            />
            <label htmlFor={each.employmentTypeId}>{each.label}</label>
          </li>
        ))}
      </ul>

      <h1>Salary Range</h1>
      <ul>
        {salaryRangesList.map(each => (
          <li key={each.salaryRangeId}>
            <input
              type="radio"
              id={each.salaryRangeId}
              name="salary"
              value={each.salaryRangeId}
              onChange={this.onChangeSalaryRange}
            />
            <label htmlFor={each.salaryRangeId}>{each.label}</label>
          </li>
        ))}
      </ul>
    </div>
  )

  renderJobs = () => {
    const {jobsApiStatus, jobsData} = this.state
    switch (jobsApiStatus) {
      case 'IN_PROGRESS':
        return (
          <div data-testid="loader">
            <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
          </div>
        )
      case 'SUCCESS':
        if (jobsData.length === 0) {
          return (
            <div className="no-jobs-view">
              <img
                src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
                alt="no jobs"
              />
              <h1>No Jobs Found</h1>
              <p>We could not find any jobs. Try other filters</p>
            </div>
          )
        }
        return (
          <ul className="jobs-list">
            {jobsData.map(job => (
              <li key={job.id} className="job-card">
                <Link to={`/jobs/${job.id}`}>
                  <img src={job.companyLogoUrl} alt="company logo" />
                  <h1>{job.title}</h1>
                  <p>{job.rating}</p>
                  <p>{job.location}</p>
                  <p>{job.employmentType}</p>
                  <h1>Description</h1>
                  <p>{job.jobDescription}</p>
                </Link>
              </li>
            ))}
          </ul>
        )
      case 'FAILURE':
        return (
          <div className="failure-view">
            <img
              src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
              alt="failure view"
            />
            <h1>Oops! Something Went Wrong</h1>
            <p>We cannot seem to find the page you are looking for</p>
            <button type="button" onClick={this.getJobs}>
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  render() {
    const {searchInput} = this.state

    return (
      <>
        <Header />
        <div className="jobs-container">
          <div className="left-section">
            {this.renderProfile()}
            {this.renderFilters()}
          </div>
          <div className="right-section">
            <div className="search-bar">
              <input
                type="search"
                value={searchInput}
                onChange={this.onChangeSearch}
              />
              <button
                type="button"
                data-testid="searchButton"
                onClick={this.onClickSearch}
              >
                Search
              </button>
            </div>
            {this.renderJobs()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
