import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Companies.css';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    description: '',
    website: '',
    location: '',
    industry: '',
    contactPerson: {
      name: '',
      phone: '',
      email: '',
    },
    requirements: {
      minCGPA: '',
      minAptitudeScore: '',
      requiredSkills: '',
    },
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies');
      setCompanies(res.data);
    } catch (error) {
      toast.error('Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('contactPerson.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        contactPerson: {
          ...formData.contactPerson,
          [field]: value,
        },
      });
    } else if (name.startsWith('requirements.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        requirements: {
          ...formData.requirements,
          [field]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        requirements: {
          ...formData.requirements,
          minCGPA: formData.requirements.minCGPA ? parseFloat(formData.requirements.minCGPA) : 0,
          minAptitudeScore: formData.requirements.minAptitudeScore
            ? parseFloat(formData.requirements.minAptitudeScore)
            : 0,
          requiredSkills: formData.requirements.requiredSkills
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s),
        },
      };

      if (editing) {
        await api.put(`/companies/${editing}`, submitData);
        toast.success('Company updated successfully');
      } else {
        await api.post('/companies', submitData);
        toast.success('Company created successfully');
      }

      resetForm();
      fetchCompanies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save company');
    }
  };

  const handleEdit = (company) => {
    setEditing(company._id);
    setFormData({
      name: company.name || '',
      email: company.email || '',
      description: company.description || '',
      website: company.website || '',
      location: company.location || '',
      industry: company.industry || '',
      contactPerson: {
        name: company.contactPerson?.name || '',
        phone: company.contactPerson?.phone || '',
        email: company.contactPerson?.email || '',
      },
      requirements: {
        minCGPA: company.requirements?.minCGPA || '',
        minAptitudeScore: company.requirements?.minAptitudeScore || '',
        requiredSkills: company.requirements?.requiredSkills?.join(', ') || '',
      },
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company?')) {
      return;
    }

    try {
      await api.delete(`/companies/${id}`);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      description: '',
      website: '',
      location: '',
      industry: '',
      contactPerson: {
        name: '',
        phone: '',
        email: '',
      },
      requirements: {
        minCGPA: '',
        minAptitudeScore: '',
        requiredSkills: '',
      },
    });
    setEditing(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="companies">
        <div className="companies-header">
          <h1>Manage Companies</h1>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'Cancel' : '+ Add Company'}
          </button>
        </div>

        {showForm && (
          <div className="company-form-card">
            <h2>{editing ? 'Edit Company' : 'Add New Company'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Industry</label>
                  <input
                    type="text"
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <h3>Contact Person</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    name="contactPerson.name"
                    value={formData.contactPerson.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="contactPerson.phone"
                    value={formData.contactPerson.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="contactPerson.email"
                    value={formData.contactPerson.email}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <h3>Requirements</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Min CGPA</label>
                  <input
                    type="number"
                    name="requirements.minCGPA"
                    value={formData.requirements.minCGPA}
                    onChange={handleChange}
                    min="0"
                    max="10"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label>Min Aptitude Score</label>
                  <input
                    type="number"
                    name="requirements.minAptitudeScore"
                    value={formData.requirements.minAptitudeScore}
                    onChange={handleChange}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="form-group">
                  <label>Required Skills (comma-separated)</label>
                  <input
                    type="text"
                    name="requirements.requiredSkills"
                    value={formData.requirements.requiredSkills}
                    onChange={handleChange}
                    placeholder="JavaScript, Python, React"
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editing ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="companies-list">
          {companies.length === 0 ? (
            <p className="no-companies">No companies found</p>
          ) : (
            companies.map((company) => (
              <div key={company._id} className="company-card">
                <div className="company-header">
                  <h3>{company.name}</h3>
                  <div className="company-actions">
                    <button onClick={() => handleEdit(company)} className="btn btn-sm btn-primary">
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(company._id)}
                      className="btn btn-sm btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="company-info">
                  <p><strong>Email:</strong> {company.email}</p>
                  {company.location && <p><strong>Location:</strong> {company.location}</p>}
                  {company.industry && <p><strong>Industry:</strong> {company.industry}</p>}
                  {company.description && <p>{company.description}</p>}
                </div>
                {company.requirements && (
                  <div className="company-requirements">
                    <strong>Requirements:</strong>
                    {company.requirements.minCGPA > 0 && (
                      <span> Min CGPA: {company.requirements.minCGPA}</span>
                    )}
                    {company.requirements.minAptitudeScore > 0 && (
                      <span> Min Aptitude: {company.requirements.minAptitudeScore}%</span>
                    )}
                    {company.requirements.requiredSkills?.length > 0 && (
                      <span> Skills: {company.requirements.requiredSkills.join(', ')}</span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Companies;

