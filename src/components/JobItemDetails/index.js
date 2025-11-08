// src/components/JobItemDetails/index.js

import {Component} from 'react'
import {withRouter} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import Header from '../Header'
import './index.css'

class JobItemDetails extends Component {
  state = {
    jobData: {},
    similarJobs: [],
    skills: [],
    lifeAtCompany: {},
    apiStatus: 'INITIAL',
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: 'IN_PROGRESS'})
    const {match} = this.props
    const {id} = match.params
    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const jobDetails = data.job_details
      const updatedJob = {
        companyLogoUrl: jobDetails.company_logo_url,
        title: jobDetails.title,
        rating: jobDetails.rating,
        location: jobDetails.location,
        employmentType: jobDetails.employment_type,
        packagePerAnnum: jobDetails.package_per_annum,
        jobDescription: jobDetails.job_description,
        companyWebsiteUrl: jobDetails.company_website_url,
      }
      const updatedSkills = jobDetails.skills.map(each => ({
        name: each.name,
        imageUrl: each.image_url,
      }))
      const updatedLife = {
        description: jobDetails.life_at_company.description,
        imageUrl: jobDetails.life_at_company.image_url,
      }
      const updatedSimilar = data.similar_jobs.map(each => ({
        id: each.id,
        companyLogoUrl: each.company_logo_url,
        title: each.title,
        rating: each.rating,
        location: each.location,
        employmentType: each.employment_type,
        jobDescription: each.job_description,
      }))

      this.setState({
        jobData: updatedJob,
        skills: updatedSkills,
        lifeAtCompany: updatedLife,
        similarJobs: updatedSimilar,
        apiStatus: 'SUCCESS',
      })
    } else {
      this.setState({apiStatus: 'FAILURE'})
    }
  }

  renderLoader = () => (
    <div data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderFailure = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderSuccess = () => {
    const {jobData, skills, lifeAtCompany, similarJobs} = this.state
    return (
      <div className="job-details-container">
        <div className="job-card">
          <img src={jobData.companyLogoUrl} alt="job details company logo" />
          <h1>{jobData.title}</h1>
          <p>{jobData.rating}</p>
          <p>{jobData.location}</p>
          <p>{jobData.employmentType}</p>
          <p>{jobData.packagePerAnnum}</p>
          <h1>Description</h1>
          <a href={jobData.companyWebsiteUrl} target="_blank" rel="noreferrer">
            Visit
          </a>
          <p>{jobData.jobDescription}</p>
        </div>

        <h1>Skills</h1>
        <ul>
          {skills.map(skill => (
            <li key={skill.name}>
              <img src={skill.imageUrl} alt={skill.name} />
              <p>{skill.name}</p>
            </li>
          ))}
        </ul>

        <h1>Life at Company</h1>
        <p>{lifeAtCompany.description}</p>
        <img src={lifeAtCompany.imageUrl} alt="life at company" />

        <h1>Similar Jobs</h1>
        <ul>
          {similarJobs.map(job => (
            <li key={job.id}>
              <img src={job.companyLogoUrl} alt="similar job company logo" />
              <h1>{job.title}</h1>
              <p>{job.rating}</p>
              <p>{job.location}</p>
              <p>{job.employmentType}</p>
              <h1>Description</h1>
              <p>{job.jobDescription}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state
    return (
      <>
        <Header />
        <div className="job-item-details-container">
          {apiStatus === 'IN_PROGRESS' && this.renderLoader()}
          {apiStatus === 'SUCCESS' && this.renderSuccess()}
          {apiStatus === 'FAILURE' && this.renderFailure()}
        </div>
      </>
    )
  }
}

export default withRouter(JobItemDetails)
